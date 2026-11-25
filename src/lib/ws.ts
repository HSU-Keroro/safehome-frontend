import { Platform } from 'react-native';
import { getAuthHeaders } from '@/lib/http';
import type { ServerEvent } from '@/types/api';

/**
 * 서버 이벤트 수신용 WebSocket (수신 전용 — 제어 · 승인은 REST 로만)
 *  - 끊기면 지수 백오프(1s → 2s → 4s … 최대 30s, 지터)로 다시 연결
 *  - 1008(정책 위반)은 몇 번만 다시 시도하고 'failed' 로 멈춘다
 *  - event_id 로 중복 이벤트를 거른다
 * 끊겼다고 제어 명령을 다시 보내지 않는다. 다시 연결되면 onOpen 에서 REST 로 재조회한다
 */
export type SocketStatus = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'failed';

const BASE_DELAY_MS = 1000;
const MAX_DELAY_MS = 30_000;
const POLICY_RETRY_LIMIT = 3;
const SEEN_LIMIT = 200;

// RN 의 WebSocket 은 세 번째 인자로 헤더를 받는다 (브라우저 WebSocket 은 헤더를 못 보냄)
type NativeWebSocket = new (
  url: string,
  protocols: string | string[] | undefined,
  options: { headers: Record<string, string> },
) => WebSocket;

async function openSocket(url: string) {
  const headers = await getAuthHeaders();
  if (Platform.OS === 'web' || Object.keys(headers).length === 0) return new WebSocket(url);
  return new (WebSocket as unknown as NativeWebSocket)(url, undefined, { headers });
}

type Options = {
  url: string;
  onEvent: (event: ServerEvent) => void;
  /** 처음 연결 · 다시 연결될 때마다 */
  onOpen: () => void;
  onStatusChange: (status: SocketStatus) => void;
};

export function createEventSocket({ url, onEvent, onOpen, onStatusChange }: Options) {
  let socket: WebSocket | null = null;
  let running = false;
  let attempt = 0;
  let policyFailures = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  const seen = new Set<string>();

  const isDuplicate = (eventId: string) => {
    if (seen.has(eventId)) return true;
    seen.add(eventId);
    // Set 은 넣은 순서를 지키므로 가장 오래된 것부터 지운다
    if (seen.size > SEEN_LIMIT) seen.delete(seen.values().next().value as string);
    return false;
  };

  const scheduleReconnect = () => {
    const delay = Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS);
    attempt += 1;
    onStatusChange('reconnecting');
    retryTimer = setTimeout(connect, delay * (0.5 + Math.random() * 0.5));
  };

  async function connect() {
    if (!url) {
      console.warn('[ws] 주소가 없어 연결하지 않음 (EXPO_PUBLIC_API_URL / EXPO_PUBLIC_WS_URL)');
      onStatusChange('failed');
      return;
    }
    onStatusChange(attempt === 0 ? 'connecting' : 'reconnecting');

    const ws = await openSocket(url);
    if (!running) {
      ws.close(1000);
      return;
    }
    socket = ws;

    ws.onopen = () => {
      attempt = 0;
      policyFailures = 0;
      onStatusChange('open');
      onOpen();
    };

    ws.onmessage = (e) => {
      let event: ServerEvent;
      try {
        event = JSON.parse(String(e.data));
      } catch {
        console.warn('[ws] JSON 이 아닌 메시지', e.data);
        return;
      }
      if (event.event_id && isDuplicate(event.event_id)) return;
      onEvent(event);
    };

    // 오류 뒤에는 onclose 가 따라오므로 거기서 처리한다
    ws.onerror = () => {};

    ws.onclose = (e) => {
      if (socket !== ws) return; // stop() 으로 닫은 연결
      socket = null;
      if (!running) return;

      if (e.code === 1008) {
        policyFailures += 1;
        console.warn('[ws] 정책 위반으로 연결 종료', e.reason);
        if (policyFailures > POLICY_RETRY_LIMIT) {
          running = false;
          onStatusChange('failed');
          return;
        }
      }
      scheduleReconnect();
    };
  }

  return {
    /** 포그라운드로 올 때 */
    start() {
      if (running) return;
      running = true;
      attempt = 0;
      policyFailures = 0;
      connect();
    },
    /** 백그라운드로 갈 때 */
    stop() {
      running = false;
      clearTimeout(retryTimer);
      const ws = socket;
      socket = null;
      ws?.close(1000);
      onStatusChange('idle');
    },
  };
}
