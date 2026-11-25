import { confirmRequest, getPendingRequests, getRequest } from '@/lib/api';
import { createStore } from '@/lib/createStore';
import { ApiError } from '@/lib/http';
import type {
  ConfirmationDecision,
  RequestDetail,
  RequestStatus,
  RequestUpdatedData,
} from '@/types/api';
import { isFinished, isInProgress } from '@/utils/request';

/**
 * 추적 중인 요청 (request_id → 최신 상태)
 * 202 접수 · WS request.updated · 조회 API 결과를 한곳에 합친다
 */
export type TrackedRequest = Omit<RequestDetail, 'message'> & {
  /** 접수 직후엔 서버 문구가 아직 없다 */
  message: string | null;
  /** 재검사로 제안이 바뀌어 이 요청 대신 확인을 받는 새 요청 */
  superseded_by: string | null;
  /** 서버에 요청이 없을 때(404) 보여줄 문구. 있으면 더 이상 추적하지 않는다 */
  lost_message: string | null;
  /** 승인 · 취소를 보낸 요청. 같은 요청이 다시 확인 대기로 돌아오지 않는다 (재제안은 새 요청으로 옴) */
  decided: boolean;
  /** 이 앱에서 요청을 보낸 시각(ms). 걸린 시간 표시용 */
  started_at: number | null;
};

export const requestsStore = createStore<Record<string, TrackedRequest>>({});

const empty = (id: string): TrackedRequest => ({
  request_id: id,
  status: 'accepted',
  message: null,
  confirmation_expires_at: null,
  related_request_id: null,
  results: [],
  error: null,
  superseded_by: null,
  lost_message: null,
  decided: false,
  started_at: null,
});

function patch(id: string, changes: Partial<TrackedRequest>) {
  requestsStore.set((prev) => ({ ...prev, [id]: { ...(prev[id] ?? empty(id)), ...changes } }));
}

/**
 * 늦게 도착한 옛 상태인지
 *  - 끝난 요청이 진행 중으로 되돌아가지 않게
 *  - 승인 · 취소한 요청이 확인 대기로 되돌아가지 않게 (승인 응답 뒤에 옛 이벤트가 오는 경우가 있음)
 */
function isOutdated(id: string, status: RequestStatus) {
  const current = requestsStore.get()[id];
  if (!current) return false;
  if (isFinished(current.status) && !isFinished(status)) return true;
  return current.decided && status === 'awaiting_confirmation';
}

/** 재검사로 새 확인 요청이 오면 이전 요청의 확인 UI 를 닫고 새 요청으로 넘긴다 */
function linkRelated(id: string, status: RequestStatus, relatedId: string | null) {
  if (relatedId && status === 'awaiting_confirmation' && requestsStore.get()[relatedId]) {
    // Re-proposals keep the originating app's speech ownership. A board
    // request has no local started_at, even if its question is visible here.
    const parent = requestsStore.get()[relatedId];
    if (parent.started_at !== null && requestsStore.get()[id]?.started_at === null) {
      patch(id, { started_at: parent.started_at });
    }
    patch(relatedId, { superseded_by: id });
  }
}

/** 다시 확인할 요청 — 진행 중이거나 승인을 기다리는 것 */
export function getPendingIds() {
  return Object.values(requestsStore.get())
    .filter(
      (r) => !r.lost_message && (isInProgress(r.status) || r.status === 'awaiting_confirmation'),
    )
    .map((r) => r.request_id);
}

/** 202 접수 직후. WS 이벤트가 먼저 왔으면 그 상태를 그대로 둔다 */
export function trackRequest(id: string, status: RequestStatus, startedAt: number) {
  if (requestsStore.get()[id]) patch(id, { started_at: startedAt });
  else patch(id, { status, started_at: startedAt });
}

const refreshing = new Set<string>();
const refreshAgain = new Set<string>();

let loadingPending = false;
/** 앱이 꺼져 있거나 연결이 끊겨 놓친 보드 질문도 같은 세션에서 복구한다. */
export async function refreshPendingRequests() {
  if (loadingPending) return;
  loadingPending = true;
  try {
    const { requests } = await getPendingRequests();
    for (const detail of requests) {
      if (isOutdated(detail.request_id, detail.status)) continue;
      patch(detail.request_id, { ...detail, results: detail.results ?? [] });
      linkRelated(detail.request_id, detail.status, detail.related_request_id);
    }
  } catch {
    // 오프라인을 취소나 실행 실패로 바꾸지 않는다. 다음 동기화에서 재조회한다.
  } finally {
    loadingPending = false;
  }
}

/** GET 으로 다시 읽어 합친다. 네트워크 오류는 실행 실패로 보지 않고 상태를 그대로 둔다 */
export async function refreshRequest(id: string) {
  if (refreshing.has(id)) {
    refreshAgain.add(id);
    return;
  }
  refreshing.add(id);
  try {
    const detail = await getRequest(id);
    if (isOutdated(id, detail.status)) return;
    patch(id, { ...detail, results: detail.results ?? [] });
    linkRelated(id, detail.status, detail.related_request_id);
  } catch (e) {
    if (e instanceof ApiError && e.code === 'REQUEST_NOT_FOUND') patch(id, { lost_message: e.message });
  } finally {
    refreshing.delete(id);
    if (refreshAgain.delete(id)) refreshRequest(id);
  }
}

/** WS request.updated */
export function handleRequestUpdated(data: RequestUpdatedData) {
  const { request_id, status, message, related_request_id } = data;
  if (isOutdated(request_id, status)) return;

  patch(request_id, { status, message, related_request_id });
  linkRelated(request_id, status, related_request_id);

  // 만료 시각 · 기기별 결과 · 오류는 이벤트에 없을 수 있어 조회로 채운다
  if (status === 'awaiting_confirmation' || isFinished(status)) refreshRequest(request_id);
}

/** 승인 · 취소 버튼. 실패하면 오류를 그대로 던진다 (자동 재시도 안 함) */
export async function decideRequest(id: string, decision: ConfirmationDecision) {
  try {
    const res = await confirmRequest(id, decision);
    patch(id, { decided: true, confirmation_expires_at: null });
    if (!isOutdated(id, res.status)) patch(id, { status: res.status });
    refreshRequest(id);
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.code === 'REQUEST_NOT_FOUND') patch(id, { lost_message: e.message });
      if (e.code === 'REQUEST_NOT_PENDING' || e.code === 'CONFIRMATION_EXPIRED') refreshRequest(id);
    }
    throw e;
  }
}
