import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { DeviceResultList } from '@/components/request/DeviceResultList';
import { Button } from '@/components/ui/Button';
import { Card, type CardTone } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useNow } from '@/hooks/useNow';
import { ApiError, errorMessage } from '@/lib/http';
import { connectionStore } from '@/stores/connection';
import { decideRequest, refreshRequest, type TrackedRequest } from '@/stores/requests';
import type { ConfirmationDecision, RequestStatus } from '@/types/api';
import { REQUEST_STATUS_LABELS, isInProgress } from '@/utils/request';
import { requestDisplayMessage } from '@/utils/requestPresentation';

export const REQUEST_TONES: Record<RequestStatus, CardTone> = {
  accepted: 'muted',
  interpreting: 'muted',
  checking: 'muted',
  executing: 'muted',
  awaiting_confirmation: 'info',
  needs_clarification: 'warning',
  succeeded: 'success',
  partial_success: 'warning',
  rejected: 'muted',
  failed: 'danger',
  cancelled: 'muted',
  expired: 'muted',
};

// 이 오류가 오면 확인 UI 를 닫는다
const CLOSE_CODES = ['REQUEST_NOT_FOUND', 'REQUEST_NOT_PENDING', 'CONFIRMATION_EXPIRED'];

/**
 * 요청 진행 · 결과 카드. 질문·오류는 유지하고 결과 안내의 반복만 줄인다
 *  - 진행 중  : 로딩 + message
 *  - 확인 대기: message + 남은 시간 + [승인] [취소]
 *  - 끝       : 상태 + message + 기기별 결과 (일부 성공은 기기별로 나눠 보여준다)
 * 사용: <RequestStatusCard request={request} submitting={submitting} submitError={submitError} />
 */
type Props = {
  request: TrackedRequest | null;
  submitting: boolean;
  submitError: string | null;
};

export function RequestStatusCard({ request, submitting, submitError }: Props) {
  const socket = connectionStore.useSelector((s) => s.socket);

  if (submitting) {
    return (
      <Card tone="muted" style={styles.row}>
        <ActivityIndicator color={colors.black.normal} />
        <Text variant="semibold18">요청을 보내는 중이에요</Text>
      </Card>
    );
  }

  if (submitError) {
    return (
      <Card tone="danger">
        <Text variant="semibold18">요청을 보내지 못했어요</Text>
        <Text variant="regular16">{submitError}</Text>
      </Card>
    );
  }

  if (!request) return null;

  if (request.lost_message) {
    return (
      <Card tone="muted">
        <Text variant="regular16">{request.lost_message}</Text>
      </Card>
    );
  }

  const inProgress = isInProgress(request.status);
  const message = requestDisplayMessage(request);

  return (
    <View accessibilityLiveRegion="polite">
      <Card tone={REQUEST_TONES[request.status]} style={styles.card}>
        <View style={styles.row}>
          {inProgress && <ActivityIndicator color={colors.black.normal} />}
          <Text variant="semibold20">{REQUEST_STATUS_LABELS[request.status]}</Text>
        </View>

        {message ? <Text variant="regular16">{message}</Text> : null}

        {request.status === 'awaiting_confirmation' && (
          <ConfirmationPanel key={request.request_id} request={request} />
        )}

        {request.error && (
          <Text variant="regular16" color={colors.red.normal}>
            {request.error.message}
          </Text>
        )}

        {request.results.length > 0 && <DeviceResultList results={request.results} />}

        {inProgress && socket !== 'open' && (
          <Text variant="regular15" color={colors.white.darker}>
            실시간 연결 끊김 · 결과 확인 중
          </Text>
        )}
      </Card>
    </View>
  );
}

function formatRemaining(seconds: number) {
  if (seconds < 60) return `${seconds}초`;
  return `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
}

function ConfirmationPanel({ request }: { request: TrackedRequest }) {
  const now = useNow(1000);
  const [deciding, setDeciding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);

  const expiresAt = request.confirmation_expires_at
    ? Date.parse(request.confirmation_expires_at)
    : NaN;
  const remaining = Number.isNaN(expiresAt)
    ? null
    : Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = remaining === 0;

  // 만료되면 버튼을 막고 서버 상태를 다시 읽는다
  useEffect(() => {
    if (expired) refreshRequest(request.request_id);
  }, [expired, request.request_id]);

  const decide = async (decision: ConfirmationDecision) => {
    setDeciding(true);
    setError(null);
    try {
      await decideRequest(request.request_id, decision);
    } catch (e) {
      setError(errorMessage(e));
      if (e instanceof ApiError && CLOSE_CODES.includes(e.code)) setClosed(true);
    } finally {
      setDeciding(false);
    }
  };

  if (closed) {
    return (
      <Text variant="regular16" color={colors.red.normal}>
        {error}
      </Text>
    );
  }

  const disabled = deciding || expired || !Number.isFinite(expiresAt) || request.decided
    || !!request.superseded_by || !!request.lost_message;

  return (
    <View style={styles.confirm}>
      {remaining !== null && (
        <Text variant="semibold16" color={expired ? colors.red.normal : colors.blue.darker}>
          {expired
            ? '승인 시간 만료 · 상태 확인 중'
            : `남은 시간 ${formatRemaining(remaining)}`}
        </Text>
      )}
      <View style={styles.buttons}>
        <Button
          label="승인"
          disabled={disabled}
          onPress={() => decide('approve')}
          style={styles.flex}
        />
        <Button
          label="취소"
          variant="outline"
          disabled={disabled}
          onPress={() => decide('cancel')}
          style={styles.flex}
        />
      </View>
      {error && (
        <Text variant="regular16" color={colors.red.normal}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  confirm: {
    gap: 10,
    marginTop: 4,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
});
