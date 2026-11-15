import { router } from 'expo-router';
import { useEffect } from 'react';
import { outingScreenFor } from '@/features/outing/checks';
import type { TrackedRequest } from '@/stores/requests';

/**
 * 요청 상태가 이 화면과 맞지 않게 바뀌면 맞는 화면으로 옮긴다
 *  (점검 중 → 위험 근거 → 점검 중 → 점검 끝 / 부분 실패)
 * 사용: useOutingRedirect(request, '/outing/progress', 3000);
 */
export function useOutingRedirect(
  request: TrackedRequest | null,
  current: ReturnType<typeof outingScreenFor>,
  delayMs = 0,
) {
  const target = request && !request.lost_message ? outingScreenFor(request.status) : null;
  const id = request?.request_id;

  useEffect(() => {
    if (!target || !id || target === current) return;
    const timer = setTimeout(() => router.replace({ pathname: target, params: { id } }), delayMs);
    return () => clearTimeout(timer);
  }, [target, id, current, delayMs]);
}
