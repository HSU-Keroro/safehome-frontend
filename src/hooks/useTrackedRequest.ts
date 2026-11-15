import { useEffect } from 'react';
import { refreshRequest, requestsStore } from '@/stores/requests';

// 대체 요청을 따라갈 최대 횟수 (순환 방지)
const MAX_SUPERSEDE_HOPS = 10;

/**
 * 추적 중인 요청 하나. 재검사로 다른 요청이 대신하게 되면 그 요청을 돌려준다
 * 저장소에 없으면(예: 웹 새로고침) 서버에서 읽어 온다
 * 사용: const request = useTrackedRequest(id);
 */
export function useTrackedRequest(requestId: string | null | undefined) {
  useEffect(() => {
    if (requestId && !requestsStore.get()[requestId]) refreshRequest(requestId);
  }, [requestId]);

  return requestsStore.useSelector((all) => {
    let id = requestId ?? null;
    for (let hop = 0; id && all[id]?.superseded_by && hop < MAX_SUPERSEDE_HOPS; hop++) {
      id = all[id].superseded_by;
    }
    return id ? (all[id] ?? null) : null;
  });
}
