import { usePathname, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RequestDialog } from '@/components/request/RequestDialog';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';
import { useNow } from '@/hooks/useNow';
import { useServerSync } from '@/hooks/useServerSync';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import { requestUiStore, setReplyTarget } from '@/stores/requestUi';
import { requestsStore } from '@/stores/requests';
import { isAnswerable } from '@/utils/requestPresentation';

/** 보드에서 시작한 질문도 자동 팝업 없이 앱 어디서든 열 수 있다. */
export function RequestInbox() {
  const pathname = usePathname();
  const enabled = /^\/(main|controlling|speaking|outing|setting)(\/|$)/.test(pathname);
  useServerSync(enabled);
  const styles = useContrastStyles(baseStyles);
  const requests = requestsStore.useSelector((state) => state);
  const dialogs = requestUiStore.useSelector((state) => state.dialogs);
  const now = useNow(1000);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useTrackedRequest(selectedId);
  const pending = Object.values(requests).filter((request) =>
    isAnswerable(request, now) && !Object.values(dialogs).includes(request.request_id));
  if (!enabled) return null;
  return (
    <>
      {pending.length > 0 && !selected && (
        <SafeAreaView edges={['top']} style={styles.safe}>
          <Pressable accessibilityRole="button" accessibilityLabel="확인이 필요해요. 질문 열기" onPress={() => setSelectedId(pending[0].request_id)} style={styles.banner}>
            <Text variant="bold20">확인이 필요해요{pending.length > 1 ? ` (${pending.length}건)` : ''}</Text>
            <Text variant="regular16">눌러서 질문을 보고 승인 · 취소해 주세요</Text>
          </Pressable>
        </SafeAreaView>
      )}
      <RequestDialog
        request={selected} submitting={false} submitError={null}
        onClose={() => setSelectedId(null)} global
        onVoiceReply={selected ? () => {
          setReplyTarget(selected.request_id);
          setSelectedId(null);
          router.push('/speaking');
        } : undefined}
      />
    </>
  );
}

const baseStyles = StyleSheet.create({
  safe: { backgroundColor: colors.background },
  banner: { marginHorizontal: 16, marginVertical: 8, padding: 16, borderWidth: 2,
    borderRadius: 12, borderColor: colors.black.normal, backgroundColor: colors.white.normal, gap: 6 },
});
