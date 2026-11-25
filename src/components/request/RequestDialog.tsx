import { router } from 'expo-router';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { DeviceResultList } from '@/components/request/DeviceResultList';
import { RequestStatusCard } from '@/components/request/RequestStatusCard';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { setReplyTarget, useVisibleRequest } from '@/stores/requestUi';
import { REQUEST_STATUS_LABELS } from '@/utils/request';
import { needsRequestDialog, requestDisplayMessage } from '@/utils/requestPresentation';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';
import { useSpeakResult } from '@/hooks/useSpeakResult';
import type { TrackedRequest } from '@/stores/requests';

/**
 * 요청 진행 · 확인 · 결과 창. 화면 위에 띄워서 기존 화면 디자인은 그대로 둔다
 * 사용: <RequestDialog request={request} submitting={submitting} submitError={submitError} onClose={dismiss} />
 */
type Props = {
  request: TrackedRequest | null;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  /** 있으면 '결과 음성으로 듣기' 버튼을 보인다 */
  onReplay?: () => void;
  brief?: boolean;
  global?: boolean;
  onVoiceReply?: () => void;
};

export function RequestDialog(props: Props) {
  return props.global ? <RequestContent {...props} /> : <LocalRequestDialog {...props} />;
}

function LocalRequestDialog(props: Props) {
  const full = !props.brief || needsRequestDialog(props.request);
  const focused = useVisibleRequest(full ? props.request?.request_id ?? null : null);
  if (!focused) return null;
  return <RequestContent {...props} onVoiceReply={props.request ? () => {
    setReplyTarget(props.request!.request_id);
    props.onClose();
    router.push('/speaking');
  } : undefined} />;
}

function RequestContent({ request, submitting, submitError, onClose, onReplay, brief, onVoiceReply }: Props) {
  const replay = useSpeakResult(request);
  onReplay ??= replay;
  const styles = useContrastStyles(baseStyles);
  const visible = submitting || !!submitError || !!request;

  if (brief && !needsRequestDialog(request)) {
    if (!visible) return null;
    return (
      <View style={styles.inline} accessibilityLiveRegion="polite">
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="regular20">{submitError ?? request?.lost_message ?? (request?.status === 'succeeded' && request.results.length === 1
            ? REQUEST_STATUS_LABELS[request.status] : request ? requestDisplayMessage(request) : null)
            ?? (submitting ? '요청을 보내는 중이에요' : '확인 중이에요')}</Text>
          {request && !submitError && request.results.length > 0 && <DeviceResultList results={request.results} />}
          {!submitting && onReplay && request?.message &&
            <Button label="음성으로 듣기" variant="outline" onPress={onReplay} />}
        </ScrollView>
      </View>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content}>
            <RequestStatusCard
              request={request}
              submitting={submitting}
              submitError={submitError}
            />
            {request?.status === 'awaiting_confirmation' && !request.decided && onVoiceReply && (
              <Button label="말로 답하기" variant="outline" onPress={onVoiceReply} />
            )}
            {!submitting && onReplay && request?.message && (
              <Button label="음성으로 듣기" variant="outline" onPress={onReplay} />
            )}
            {!submitting && <Button label="닫기" variant="outline" onPress={onClose} />}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const baseStyles = StyleSheet.create({
  inline: { marginHorizontal: 16, marginBottom: 24, maxHeight: '35%', flexShrink: 1,
    backgroundColor: colors.white.normal, borderColor: colors.black.normal, borderWidth: 1.5, borderRadius: 12 },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    maxHeight: '80%',
    borderRadius: 12,
    backgroundColor: colors.white.normal,
  },
  content: {
    padding: 16,
    gap: 16,
  },
});
