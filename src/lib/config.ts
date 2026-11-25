/**
 * 서버 주소 (.env)
 *  EXPO_PUBLIC_API_URL    REST 기본 주소 (예: http://192.168.0.10:8000)
 *  EXPO_PUBLIC_WS_URL     WebSocket 주소. 비우면 API 주소를 ws(s) 로 바꾸고 /api/v1/events 를 붙인다
 *  EXPO_PUBLIC_API_TOKEN  서버의 SAFEHOME_API_TOKEN. 같은 PC(localhost)면 비워도 되고, 폰 등 LAN 접속은 필수
 *                         앱 번들에 들어가므로 개발용 토큰만 넣는다 (실제 인증 · 페어링은 백엔드 미구현)
 */
const trimSlash = (url: string) => url.replace(/\/+$/, '');

export const API_BASE_URL = trimSlash(process.env.EXPO_PUBLIC_API_URL ?? '');

export const WS_URL =
  process.env.EXPO_PUBLIC_WS_URL ||
  (API_BASE_URL ? `${API_BASE_URL.replace(/^http/, 'ws')}/api/v1/events` : '');

export const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN ?? '';
