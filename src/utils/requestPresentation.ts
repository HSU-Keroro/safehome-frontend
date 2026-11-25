import type { RequestDetail } from '@/types/api';

/** 목록에 있는 상태를 안내문에서 반복하지 않는다. 질문·오류 내용은 유지한다. */
export function requestDisplayMessage(request: Pick<RequestDetail, 'status' | 'results'> & { message: string | null }) {
  const message = (request.message ?? '').replace(/\s*\(모의값\)/g, '');
  if (request.results.length > 0) {
    if (request.status === 'succeeded'
      && /^(시뮬레이터에서 |기기 보고 기준으로 )요청한 상태 조회·동작을 확인했어요\./.test(message)) {
      return request.results.length > 1 ? `${request.results.length}개 기기 확인 완료` : '처리 완료';
    }
    if ((request.status === 'partial_success' || request.status === 'failed')
      && /^(시뮬레이터에서 |기기 보고 기준으로 )일부 작업이 실패했거나 결과를 확인하지 못했어요\./.test(message)) {
      const done = request.results.filter((r) => ['applied', 'observed', 'already_satisfied'].includes(r.status)).length;
      return `${done}개 확인 · ${request.results.length - done}개 미완료`;
    }
  }
  return message;
}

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
