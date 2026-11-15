import { useEffect } from 'react';
import { AppState } from 'react-native';
import { WS_URL } from '@/lib/config';
import { createEventSocket } from '@/lib/ws';
import { addAlert } from '@/stores/alerts';
import { checkHealth, connectionStore, setServerReach, setSocketStatus } from '@/stores/connection';
import { refreshDevices, scheduleDevicesRefresh } from '@/stores/devices';
import { getPendingIds, handleRequestUpdated, refreshRequest } from '@/stores/requests';
import type { ServerEvent } from '@/types/api';

// WS 를 못 쓰는 동안 진행 중 요청을 이 간격으로 조회
const POLL_INTERVAL_MS = 2500;

function handleEvent(event: ServerEvent) {
  switch (event.type) {
    case 'request.updated':
      handleRequestUpdated(event.data);
      break;
    case 'device.updated':
      scheduleDevicesRefresh();
      break;
    case 'alert.raised':
      addAlert({ ...event.data, occurred_at: event.occurred_at });
      break;
    case 'speech.requested':
      break; // 보드 음성 모듈용 — 앱은 무시
    default:
      console.warn('[ws] 알 수 없는 이벤트', (event as { type: string }).type);
  }
}

/** (재)연결 직후 — 끊긴 동안 놓친 변화를 REST 로 다시 읽는다 */
function resync() {
  refreshDevices();
  getPendingIds().forEach(refreshRequest);
}

/** 동기화 시작. 정리 함수를 돌려준다 */
function startSync() {
  checkHealth();

  const socket = createEventSocket({
    url: WS_URL,
    onEvent: handleEvent,
    onOpen: () => {
      setServerReach('ok');
      resync();
    },
    onStatusChange: setSocketStatus,
  });
  if (AppState.currentState !== 'background') socket.start();

  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      checkHealth();
      socket.start();
    } else if (state === 'background') {
      socket.stop();
    }
  });

  const poll = setInterval(() => {
    if (connectionStore.get().socket === 'open' || AppState.currentState === 'background') return;
    getPendingIds().forEach(refreshRequest);
  }, POLL_INTERVAL_MS);

  return () => {
    subscription.remove();
    clearInterval(poll);
    socket.stop();
  };
}

// 이 훅을 쓰는 화면 수. 여러 화면이 겹쳐 있어도 연결은 하나만 유지한다
let users = 0;
let stopSync: (() => void) | null = null;

/**
 * 서버 동기화 — API 를 쓰는 화면의 레이아웃마다 호출 (몇 번 불러도 연결은 하나)
 *  - 시작 · 포그라운드 복귀 시 헬스체크
 *  - 포그라운드 동안 WS 연결, 백그라운드로 가면 정리
 *  - WS 가 끊긴 동안은 진행 중 요청을 폴링
 * TODO: 루트 레이아웃(app/_layout.tsx)에서 한 번만 부르도록 — 담당자와 협의 후
 */
export function useServerSync() {
  useEffect(() => {
    users += 1;
    if (users === 1) stopSync = startSync();
    return () => {
      users -= 1;
      if (users === 0) {
        stopSync?.();
        stopSync = null;
      }
    };
  }, []);
}
