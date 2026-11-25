import type { DeviceResult, DeviceState, Evidence, ListedDeviceId } from '@/types/api';

export const DEVICE_LABELS: Record<ListedDeviceId, string> = {
  light: '조명',
  gas: '가스 밸브',
  heater: '전열기구',
  door: '도어락',
  gas_sensor: '가스 감지기',
  air_conditioner: '에어컨', tv: 'TV', air_purifier: '공기청정기',
  curtain: '커튼', robot_vacuum: '로봇청소기',
};

/**
 * 기기 상태 글자
 * 가스는 밸브 위치(열림/잠김), 도어락은 잠금 상태로만 말한다 — '가스불', '문 열림' 이라고 하지 않는다
 */
export function describeState(state: DeviceState | null) {
  if (!state) return '알 수 없음';
  if ('position' in state) {
    const position = { open: '열림', closed: '닫힘', unknown: '알 수 없음' }[state.position];
    return state.flame === 'on' ? `${position} · 가스불 켜짐` : position;
  }
  if ('power' in state) return { on: '켜짐', off: '꺼짐', unknown: '알 수 없음' }[state.power];
  if ('lock' in state) {
    const lock = { locked: '잠김', unlocked: '잠금 해제', unknown: '알 수 없음' }[state.lock];
    return state.door_open === 'open' ? `${lock} · 문 열림` : lock;
  }
  if ('mode' in state) return { cleaning: '청소 중', paused: '일시정지', stopped: '정지', off: '꺼짐', returning: '충전대 복귀 중', docked: '충전대 대기', unknown: '알 수 없음' }[state.mode];
  return { normal: '감지 없음', detected: '가스 감지됨', unknown: '알 수 없음' }[state.alarm];
}

/** 근거를 붙인 상태. 제어 장치 보고는 센서로 확인한 것과 구분한다 */
export function describeStateWithEvidence(state: DeviceState | null, evidence: Evidence) {
  const text = describeState(state);
  if (evidence === 'actuator_report') return `${text} (장치 보고)`;
  return text;
}

/** 기기별 결과. timeout 은 실패가 아니라 '실행 여부 확인 안 됨' */
export function describeResult(result: DeviceResult) {
  const state = result.state ? ` · ${describeStateWithEvidence(result.state, result.evidence)}` : '';
  switch (result.status) {
    case 'applied':
      return `완료${state}`;
    case 'observed':
      return result.state ? describeStateWithEvidence(result.state, result.evidence) : '상태 알 수 없음';
    case 'already_satisfied':
      return `${describeStateWithEvidence(result.state, result.evidence)} · 변경 없음`;
    case 'failed':
      return result.error?.message ?? '실패';
    case 'timeout':
      return '실행 여부 확인 안 됨';
    case 'not_executed':
      return '실행 안 됨';
  }
}
