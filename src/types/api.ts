/**
 * 백엔드 API 타입 (API 연동 명세 2~4장)
 * 서버 JSON 필드 이름(snake_case)을 그대로 쓴다
 */

/** 제어할 수 있는 기기 9종 */
export type DeviceId = 'light' | 'gas' | 'heater' | 'door' | 'air_conditioner' | 'tv' | 'air_purifier' | 'curtain' | 'robot_vacuum';

/** 기기 목록에만 나오는 기기까지 포함. gas_sensor 는 보기 전용 */
export type ListedDeviceId = DeviceId | 'gas_sensor';

export type Freshness = 'fresh' | 'stale' | 'unknown';

/** 상태의 근거. actuator_report 는 제어 장치가 보고한 값이지 센서로 확인한 값이 아니다 */
export type Evidence = 'sensor' | 'actuator_report' | 'simulated' | 'unknown';

/** 기기별 상태. 값을 모르면 'unknown' */
export type DeviceState =
  | { position: 'open' | 'closed' | 'unknown'; flame?: 'on' | 'off' | 'unknown' } // gas: 가스 밸브 위치
  | { power: 'on' | 'off' | 'unknown' } // light, heater: 전원
  | { lock: 'locked' | 'unlocked' | 'unknown'; door_open?: 'open' | 'closed' | 'unknown' } // door: 도어락 잠금
  | { mode: 'cleaning' | 'paused' | 'stopped' | 'off' | 'returning' | 'docked' | 'unknown' }
  | { alarm: 'normal' | 'detected' | 'unknown' }; // gas_sensor: 가스 감지

export type RequestStatus =
  // 진행 중
  | 'accepted'
  | 'interpreting'
  | 'checking'
  | 'executing'
  // 사용자 입력 필요
  | 'awaiting_confirmation'
  | 'needs_clarification'
  // 끝
  | 'succeeded'
  | 'partial_success'
  | 'rejected'
  | 'failed'
  | 'cancelled'
  | 'expired';

export type DeviceResultStatus =
  | 'applied' // 제어 장치가 처리했다고 보고
  | 'observed' // 상태 조회 결과
  | 'already_satisfied' // 이미 목표 상태라 제어 생략
  | 'failed'
  | 'timeout' // 결과를 못 받음. 실제 실행 여부 모름
  | 'not_executed'; // 앞선 실패 등으로 명령을 안 보냄

export type RoutineName = 'leave_home' | 'sleep';

export type ErrorInfo = {
  code: string;
  message: string;
};

export type DeviceResult = {
  device_id: DeviceId;
  status: DeviceResultStatus;
  state: DeviceState | null;
  evidence: Evidence;
  error: ErrorInfo | null;
};

/** 기기별 허용 동작. 가스 열기 · 전열기구 켜기 · 도어락 해제는 없다 */
export type DeviceActions = {
  light: 'turn_on' | 'turn_off' | 'get_state';
  gas: 'close' | 'get_state';
  heater: 'turn_off' | 'get_state';
  door: 'lock' | 'get_state';
  air_conditioner: 'turn_on' | 'turn_off' | 'get_state';
  tv: 'turn_on' | 'turn_off' | 'get_state';
  air_purifier: 'turn_on' | 'turn_off' | 'get_state';
  curtain: 'open' | 'close' | 'get_state';
  robot_vacuum: 'start' | 'pause' | 'stop' | 'turn_off' | 'return_to_base' | 'get_state';
};

export type DeviceInput = {
  [K in DeviceId]: { type: 'device'; device_id: K; action: DeviceActions[K] };
}[DeviceId];

/** POST /api/v1/requests 의 input. type 에 맞는 필드만 보낸다 */
export type RequestInput =
  | { type: 'text'; text: string }
  | { type: 'routine'; name: RoutineName }
  | { type: 'status' }
  | DeviceInput;

/** 202 — 접수만 된 것. 성공이 아니다 */
export type SubmitRequestResponse = {
  request_id: string;
  status: RequestStatus;
};

export type RequestDetail = {
  request_id: string;
  status: RequestStatus;
  /** 서버가 검증한 안내 문구. 화면에서는 반복되는 결과 설명만 간결하게 표시한다 */
  message: string;
  confirmation_expires_at: string | null;
  related_request_id: string | null;
  results: DeviceResult[];
  error: ErrorInfo | null;
};

export type ConfirmationDecision = 'approve' | 'cancel';

export type ConfirmationResponse = {
  request_id: string;
  status: RequestStatus;
};

/** 기기 목록의 한 기기 — 저장된 마지막 보고값 */
export type Device = {
  device_id: ListedDeviceId;
  online: boolean;
  freshness: Freshness;
  state: DeviceState;
  evidence: Evidence;
  reported_at: string | null;
};

export type DevicesResponse = {
  devices: Device[];
};

export type RoutineResult = {
  request_id: string;
  routine: RoutineName;
  status: 'succeeded' | 'partial_success' | 'failed' | 'cancelled' | 'expired';
  message: string;
  finished_at: string;
  results: DeviceResult[];
};

export type HealthResponse = {
  status: string;
};

/* WebSocket 서버 이벤트 (수신 전용) */

export type RequestUpdatedData = Pick<
  RequestDetail,
  'request_id' | 'status' | 'message' | 'related_request_id'
>;

export type AlertRaisedData = {
  alert_id: string;
  device_id: ListedDeviceId;
  code: string;
  message: string;
};

export type ServerEvent = {
  event_id: string;
  occurred_at: string;
} & (
  | { type: 'request.updated'; data: RequestUpdatedData }
  | { type: 'device.updated'; data: { device_id: ListedDeviceId } }
  | { type: 'alert.raised'; data: AlertRaisedData }
  | { type: 'speech.requested'; data: unknown }
);
