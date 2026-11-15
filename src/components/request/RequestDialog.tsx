import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { RequestStatusCard } from '@/components/request/RequestStatusCard';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';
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
};

export function RequestDialog({ request, submitting, submitError, onClose }: Props) {
  const styles = useContrastStyles(baseStyles);
  const visible = submitting || !!submitError || !!request;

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
            {!submitting && <Button label="닫기" variant="outline" onPress={onClose} />}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const baseStyles = StyleSheet.create({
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
