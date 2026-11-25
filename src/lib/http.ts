import { API_BASE_URL, API_TOKEN } from '@/lib/config';

/** 서버가 2xx 가 아닌 응답을 준 경우. message 는 서버 문구 그대로, 분기는 code 로 한다 */
export class ApiError extends Error {
  httpStatus: number;
  code: string;

  constructor(httpStatus: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.httpStatus = httpStatus;
    this.code = code;
  }
}

/** 응답 자체를 못 받은 경우 (네트워크 끊김, 시간 초과, 서버 주소 없음) */
export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

/** 화면에 보여줄 오류 문구 */
export function errorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof NetworkError) return error.message;
  return '알 수 없는 오류가 발생했어요.';
}

type HeaderProvider = () => Record<string, string> | Promise<Record<string, string>>;

// 지금은 .env 의 개발용 토큰. 로그인 · 페어링이 생기면 setAuthHeaderProvider 로 바꾼다
let authHeaderProvider: HeaderProvider = (): Record<string, string> =>
  API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {};

/** REST · WebSocket 공통 인증 헤더 */
export function setAuthHeaderProvider(provider: HeaderProvider) {
  authHeaderProvider = provider;
}

export async function getAuthHeaders() {
  return authHeaderProvider();
}

const TIMEOUT_MS = 10_000;

type Options = {
  method?: 'GET' | 'POST';
  body?: unknown;
  query?: Record<string, string | undefined>;
};

/**
 * JSON 요청. 실패해도 자동 재시도하지 않는다 — 제어 요청이 두 번 실행되지 않게
 * 사용: const data = await request<DevicesResponse>('/api/v1/devices');
 */
export async function request<T>(path: string, { method = 'GET', body, query }: Options = {}) {
  if (!API_BASE_URL) {
    throw new NetworkError('서버 주소가 설정되지 않았어요. (.env 의 EXPO_PUBLIC_API_URL)');
  }

  const params = Object.entries(query ?? {}).filter(
    (entry): entry is [string, string] => entry[1] !== undefined,
  );
  const qs = params.length
    ? `?${params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`
    : '';

  const headers: Record<string, string> = { ...(await getAuthHeaders()) };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE_URL}${path}${qs}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const error = data?.error;
      if (error?.code) throw new ApiError(res.status, error.code, error.message);
      throw new ApiError(res.status, 'UNKNOWN', `서버 오류가 발생했어요. (${res.status})`);
    }
    if (data === null) {
      throw new ApiError(res.status, 'INVALID_RESPONSE', '서버 응답을 읽을 수 없어요.');
    }
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new NetworkError('서버에 연결할 수 없어요. 네트워크를 확인해 주세요.');
  } finally {
    clearTimeout(timer);
  }
}
