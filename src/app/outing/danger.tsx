import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { describeDevice, isSafeState } from '@/features/outing/checks';
import { useOutingRedirect } from '@/features/outing/hooks/useOutingRedirect';
import { useContrastStyles } from '@/hooks/useContrast';
import { useDevices } from '@/hooks/useDevices';
import { useNow } from '@/hooks/useNow';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import { errorMessage } from '@/lib/http';
import { decideRequest, refreshRequest } from '@/stores/requests';
import type { ConfirmationDecision, DeviceId } from '@/types/api';
import { DEVICE_LABELS, describeState, describeStateWithEvidence } from '@/utils/device';
import { formatAgo } from '@/utils/time';

// 승인 버튼 문구 (위험 항목이 하나일 때)
const APPROVE_LABELS: Partial<Record<DeviceId, string>> = {
  gas: '가스 잠그고 계속',
  heater: '전열기구 끄고 계속',
  light: '조명 끄고 계속',
  door: '도어락 잠그고 계속',
  tv: 'TV 끄고 계속', air_conditioner: '에어컨 끄고 계속', air_purifier: '공기청정기 끄고 계속', robot_vacuum: '청소기 끄고 계속',
};

export default function OutingDanger() {
  const styles = useContrastStyles(baseStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useTrackedRequest(id);
  const { devices } = useDevices();
  const now = useNow(1000);
  const [deciding, setDeciding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 승인하면 점검 중, 취소 · 만료되면 부분 실패 화면으로 자동 이동
  useOutingRedirect(request, '/outing/danger');

  const risky = request?.results.filter((r) => !isSafeState(r.device_id, r.state)) ?? [];
  const first = risky[0];
  const firstDevice = devices?.find((d) => d.device_id === first?.device_id);

  const expiresAt = request?.confirmation_expires_at
    ? Date.parse(request.confirmation_expires_at)
    : NaN;
  const remaining = Number.isNaN(expiresAt) ? null : Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = remaining === 0;

  // 만료되면 서버 상태를 한 번 다시 읽는다 (expired 로 바뀌면 화면 이동)
  // request 객체가 아니라 id 에 의존해야 조회 결과가 들어올 때마다 다시 조회하지 않는다
  const requestId = request?.request_id;
  useEffect(() => {
    if (expired && requestId) refreshRequest(requestId);
  }, [expired, requestId]);

  const decide = async (decision: ConfirmationDecision) => {
    if (!request) return;
    setDeciding(true);
    setError(null);
    try {
      await decideRequest(request.request_id, decision);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setDeciding(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text variant="bold16" color={colors.red.normal}>
            위험 항목 {risky.length}개
          </Text>
          <Text variant="bold26">{first ? describeDevice(first) : '확인이 필요해요'}</Text>
        </View>

        <Card tone="danger" style={styles.dangerCard}>
          <Text variant="semibold18">{first ? DEVICE_LABELS[first.device_id] : '-'}</Text>
          <Text variant="bold32">현재 상태 {first ? describeState(first.state) : '-'}</Text>
          <Text variant="regular15" color={colors.white.darkActive}>
            {firstDevice?.reported_at
              ? `마지막 보고 ${formatAgo(firstDevice.reported_at, now)}`
              : '마지막 보고 없음'}
          </Text>
        </Card>

        <View style={styles.section}>
          <Text variant="regular20" color={colors.white.darker}>
            왜 위험으로 판단했나요?
          </Text>
          <Card>
            {risky.map((r, i) => (
              <Text key={r.device_id} variant="regular16">
                {i + 1}  {DEVICE_LABELS[r.device_id]}{' '}
                {describeStateWithEvidence(r.state, r.evidence)}
              </Text>
            ))}
          </Card>
        </View>

        <Card tone="muted">
          <Text variant="semibold18">승인하면 실행할 작업</Text>
          <Text variant="regular16" color={colors.white.darker}>
            {request?.message ?? ''}
          </Text>
        </Card>

        <View style={styles.buttons}>
          <Button
            label={risky.length === 1 ? (APPROVE_LABELS[first.device_id] ?? '승인하고 계속') : '모두 처리하고 계속'}
            disabled={deciding || expired || !request}
            onPress={() => decide('approve')}
          />
          <Button
            label="직접 확인할게요"
            variant="secondary"
            disabled={deciding || expired || !request}
            onPress={() => decide('cancel')}
          />
        </View>

        <Text variant="regular15" color={error ? colors.red.normal : colors.white.darker}>
          {error ??
            `사용자 확인 전에는 기기가 제어되지 않습니다.${
              remaining !== null ? ` (남은 시간 ${remaining}초)` : ''
            }`}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    padding: 24,
    gap: 20,
  },
  header: {
    gap: 12,
  },
  dangerCard: {
    borderColor: colors.red.dark,
    gap: 12,
  },
  section: {
    gap: 12,
  },
  buttons: {
    gap: 20,
    marginTop: 12,
  },
});
