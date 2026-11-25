/**
 * API 경로 — 경로가 바뀌면 여기만 고친다 (safehome-backend server/app/main.py 와 맞춤)
 * WebSocket(/api/v1/events)은 config.ts 의 WS_URL
 */
export const ENDPOINTS = {
  requests: '/api/v1/requests',
  pendingRequests: '/api/v1/requests/pending',
  request: (id: string) => `/api/v1/requests/${encodeURIComponent(id)}`,
  confirmation: (id: string) => `/api/v1/requests/${encodeURIComponent(id)}/confirmation`,
  devices: '/api/v1/devices',
  transcription: '/api/v1/voice/transcriptions',
  speech: (id: string) => `/api/v1/requests/${encodeURIComponent(id)}/speech`,
  latestRoutine: '/api/v1/routines/latest',
  health: '/health',
};
