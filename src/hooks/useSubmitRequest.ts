import { useRef, useState } from 'react';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import { submitRequest } from '@/lib/api';
import { ApiError, errorMessage } from '@/lib/http';
import { trackRequest } from '@/stores/requests';
import type { RequestInput } from '@/types/api';
import { isInProgress } from '@/utils/request';

/**
 * 요청 보내기 + 이 화면에서 보낸 마지막 요청 따라가기
 *  - 보내는 중에는 다시 보내지 않는다. 실패해도 자동 재시도하지 않는다
 *  - 새 요청을 보내면 이전 요청(확인 UI 포함)은 화면에서 내린다
 *  - 재검사로 다른 요청이 대신하게 되면 그 요청을 보여준다
 * 사용: const { submit, submitting, submitError, request, busy } = useSubmitRequest();
 *       const id = await submit(input);  // 실패하면 null
 */
export function useSubmitRequest() {
  const [requestId, setRequestId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const sendingRef = useRef(false);
  const request = useTrackedRequest(requestId);

  const submit = async (input: RequestInput, replyToRequestId?: string) => {
    if (sendingRef.current) return null;
    sendingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    setRequestId(null);
    try {
      const startedAt = Date.now();
      const res = await submitRequest(input, replyToRequestId);
      trackRequest(res.request_id, res.status, startedAt);
      setRequestId(res.request_id);
      return res.request_id;
    } catch (e) {
      if (e instanceof ApiError && e.code === 'INVALID_JSON') {
        console.error('[request] 서버가 요청 본문을 읽지 못함', input, e);
      }
      setSubmitError(errorMessage(e));
      return null;
    } finally {
      sendingRef.current = false;
      setSubmitting(false);
    }
  };

  // 진행 중인 요청이 있으면 제어 버튼을 막는다
  const busy = submitting || (!!request && !request.lost_message && isInProgress(request.status));

  /** 결과 창 닫기. 요청 자체는 서버에서 계속 진행된다 */
  const dismiss = () => {
    setRequestId(null);
    setSubmitError(null);
  };

  return { submit, submitting, submitError, request, busy, dismiss, follow: setRequestId };
}
