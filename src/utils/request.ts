import type { RequestStatus } from '@/types/api';

const IN_PROGRESS: RequestStatus[] = ['accepted', 'interpreting', 'checking', 'executing'];
const FINISHED: RequestStatus[] = [
  'succeeded',
  'partial_success',
  'rejected',
  'failed',
  'cancelled',
  'expired',
];

export const isInProgress = (status: RequestStatus) => IN_PROGRESS.includes(status);
export const isFinished = (status: RequestStatus) => FINISHED.includes(status);

/** 상태 제목. 자세한 안내는 서버 message 를 쓴다 */
export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  accepted: '요청 접수됨',
  interpreting: '말씀을 이해하는 중',
  checking: '확인 중',
  executing: '실행 중',
  awaiting_confirmation: '확인이 필요해요',
  needs_clarification: '다시 말씀해 주세요',
  succeeded: '완료',
  partial_success: '일부만 완료',
  rejected: '실행하지 않음',
  failed: '실패',
  cancelled: '취소됨',
  expired: '시간 초과',
};
