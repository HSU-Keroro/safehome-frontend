import { ENDPOINTS } from '@/lib/endpoints';
import { request } from '@/lib/http';
import type {
  ConfirmationDecision,
  ConfirmationResponse,
  DevicesResponse,
  HealthResponse,
  RequestDetail,
  RequestInput,
  RoutineName,
  RoutineResult,
  SubmitRequestResponse,
} from '@/types/api';

/** 제어 · 점검 · 자연어 입력의 진입점. 202 는 접수일 뿐 성공이 아니다 */
export const submitRequest = (input: RequestInput) =>
  request<SubmitRequestResponse>(ENDPOINTS.requests, { method: 'POST', body: { input } });

export const getRequest = (requestId: string) =>
  request<RequestDetail>(ENDPOINTS.request(requestId));

/** 승인(202) · 취소(200) */
export const confirmRequest = (requestId: string, decision: ConfirmationDecision) =>
  request<ConfirmationResponse>(ENDPOINTS.confirmation(requestId), {
    method: 'POST',
    body: { decision },
  });

/** 저장된 마지막 보고값. 기기에 새로 묻는 것은 submitRequest 의 get_state */
export const getDevices = () => request<DevicesResponse>(ENDPOINTS.devices);

/** 가장 최근에 끝난 점검. 기록이 없으면 404 ROUTINE_RESULT_NOT_FOUND */
export const getLatestRoutine = (type?: RoutineName) =>
  request<RoutineResult>(ENDPOINTS.latestRoutine, { query: { type } });

/** 서버 도달 여부만. 기기 · AI 상태와는 무관하다 */
export const healthCheck = () => request<HealthResponse>(ENDPOINTS.health);
