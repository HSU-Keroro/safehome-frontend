import { useIsFocused } from 'expo-router';
import { useEffect, useId } from 'react';
import { createStore } from '@/lib/createStore';

export const requestUiStore = createStore<{
  dialogs: Record<string, string>;
  replyTargetId: string | null;
}>({ dialogs: {}, replyTargetId: null });

export function setReplyTarget(replyTargetId: string | null) {
  requestUiStore.set((state) => ({ ...state, replyTargetId }));
}

/** 현재 보이는 화면의 확인 창은 공통 배너와 중복하지 않는다. */
export function useVisibleRequest(requestId: string | null) {
  const key = useId();
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused || !requestId) return;
    requestUiStore.set((state) => ({ ...state, dialogs: { ...state.dialogs, [key]: requestId } }));
    return () => {
      requestUiStore.set((state) => {
        const dialogs = { ...state.dialogs };
        delete dialogs[key];
        return { ...state, dialogs };
      });
    };
  }, [focused, key, requestId]);
  return focused;
}
