import { router } from 'expo-router';
import { useSubmitRequest } from '@/hooks/useSubmitRequest';
import type { RequestInput } from '@/types/api';

/**
 * 외출 점검 요청을 보내고 '점검 중' 화면으로 이동
 * 사용: const { start, starting, error, clearError } = useStartOutingRequest();
 *       start({ type: 'routine', name: 'leave_home' });
 */
export function useStartOutingRequest() {
  const { submit, submitting, submitError, dismiss } = useSubmitRequest();

  const start = async (input: RequestInput, how: 'push' | 'replace' = 'push') => {
    const id = await submit(input);
    if (!id) return;
    const devices = input.type === 'device' ? input.device_id : undefined;
    router[how]({ pathname: '/outing/progress', params: { id, devices } });
  };

  return { start, starting: submitting, error: submitError, clearError: dismiss };
}
