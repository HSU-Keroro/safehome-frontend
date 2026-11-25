/** 집에 있음 / 외출 중 */
export type HomeMode = 'home' | 'outing';

/** 위험(빨강) · 주의(노랑) · 안전(초록) */
export type SafetyLevel = 'danger' | 'warning' | 'safe';

/** 상단 안전 상태 배너 */
export type SafetyAlert = {
  level: SafetyLevel;
  title: string;
  description: string;
};

/** 기기 상태 한 줄 */
export type DeviceStatus = {
  id: string;
  label: string;
  value: string;
  level: SafetyLevel;
  gasValvePosition?: 'open' | 'closed' | 'unknown';
  activity?: 'active' | 'inactive' | 'secured' | 'idle' | 'paused' | 'unknown';
};
