import { healthCheck } from '@/lib/api';
import { createStore } from '@/lib/createStore';
import { NetworkError } from '@/lib/http';
import type { SocketStatus } from '@/lib/ws';

/** 서버 도달 여부. 'ok' 여도 기기 · AI 가 정상이라는 뜻은 아니다 */
export type ServerReach = 'unknown' | 'ok' | 'unreachable';

export const connectionStore = createStore<{ server: ServerReach; socket: SocketStatus }>({
  server: 'unknown',
  socket: 'idle',
});

export function setServerReach(server: ServerReach) {
  connectionStore.set((s) => ({ ...s, server }));
}

export function setSocketStatus(socket: SocketStatus) {
  connectionStore.set((s) => ({ ...s, socket }));
}

/** 응답을 아예 못 받을 때만 연결 불가로 본다 */
export async function checkHealth() {
  try {
    await healthCheck();
    setServerReach('ok');
  } catch (e) {
    setServerReach(e instanceof NetworkError ? 'unreachable' : 'ok');
  }
}
