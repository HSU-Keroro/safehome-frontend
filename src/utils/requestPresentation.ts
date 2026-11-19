import type { RequestDetail } from '@/types/api';

/** 질문과 여러 기기 결과는 충분한 공간에, 간단한 제어 결과는 화면 안에 표시한다. */
export function needsRequestDialog(request: Pick<RequestDetail, 'status' | 'results'> | null) {
  return !!request && (request.status === 'awaiting_confirmation'
    || request.status === 'needs_clarification' || (request.results?.length ?? 0) > 1);
}

export function isAnswerable(request: {
  status: string; decided: boolean; superseded_by: string | null;
  lost_message: string | null; confirmation_expires_at: string | null;
}, now: number) {
  return request.status === 'awaiting_confirmation' && !request.decided
    && !request.superseded_by && !request.lost_message
    && !!request.confirmation_expires_at && Date.parse(request.confirmation_expires_at) > now;
}
