import type { DeviceStatus, SafetyAlert, SafetyLevel } from '@/features/main/types';
import type { Alert } from '@/stores/alerts';
import type { ServerReach } from '@/stores/connection';
import type { Device, ListedDeviceId } from '@/types/api';
import { DEVICE_LABELS, describeState, describeStateWithEvidence } from '@/utils/device';
import { formatAgo } from '@/utils/time';

// 기기 상태 카드의 짧은 이름 (라벨 칸 폭에 맞춤)
const LABELS: Record<ListedDeviceId, string> = {
  gas: '가스',
  door: '도어락',
  heater: '전열',
  light: '조명',
  gas_sensor: '감지기',
  air_conditioner: '에어컨', tv: 'TV', air_purifier: '청정기', curtain: '커튼', robot_vacuum: '청소기',
};

// 서버 경고는 이 시간 동안 배너에 보여준다
const ALERT_SHOW_MS = 10 * 60 * 1000;

/** 가스 밸브 열림 · 가스 감지는 위험, 연결 끊김 · 오래된 정보 · 모름은 주의 */
function levelOf({ device_id, online, freshness, state }: Device): SafetyLevel {
  if ('position' in state && state.flame === 'on') return 'danger';
  if ('lock' in state && state.door_open === 'open') return 'warning';
  if (device_id === 'gas' && 'position' in state && state.position === 'open') return 'danger';
  if ('alarm' in state && state.alarm === 'detected') return 'danger';
  if (!online || freshness !== 'fresh') return 'warning';
  if ('position' in state) return state.position === 'unknown' ? 'warning' : 'safe';
  if ('power' in state) {
    if (state.power === 'unknown') return 'warning';
    return device_id === 'heater' && state.power === 'on' ? 'warning' : 'safe';
  }
  if ('lock' in state) return state.lock === 'locked' ? 'safe' : 'warning';
  if ('mode' in state) return state.mode === 'unknown' ? 'warning' : 'safe';
  return state.alarm === 'normal' ? 'safe' : 'warning';
}

/**
 * 상태 글자. 연결이 끊기면 꺼짐 · 잠김으로 단정하지 않고 '연결 끊김'
 * 센서 확인과 구분이 필요한 장치 보고는 근거를 함께 표시한다
 */
function valueOf(device: Device) {
  if (!device.online) return '연결 끊김';
  let value =
    device.evidence === 'simulated'
      ? describeState(device.state)
      : describeStateWithEvidence(device.state, device.evidence);
  if (device.device_id === 'gas') value = `밸브 ${value}`;
  if (device.freshness !== 'fresh') value += ' · 오래된 정보';
  return value;
}

/** 작동 여부와 안전 여부를 구분한다. 꺼짐도 안전하지만 작동 중 표시는 하지 않는다. */
function activityOf(device: Device): DeviceStatus['activity'] {
  if (!device.online || device.freshness !== 'fresh') return 'unknown';
  const state = device.state;
  if ('power' in state) return state.power === 'on' ? 'active' : state.power === 'off' ? 'inactive' : 'unknown';
  if ('lock' in state) return state.lock === 'locked' ? 'secured' : state.lock === 'unlocked' ? 'active' : 'unknown';
  if ('position' in state) return state.position === 'open' ? 'active'
    : state.position === 'closed' ? device.device_id === 'gas' ? 'secured' : 'inactive' : 'unknown';
  if ('mode' in state) {
    if (state.mode === 'cleaning' || state.mode === 'returning') return 'active';
    if (state.mode === 'paused') return 'paused';
    if (state.mode === 'docked') return 'idle';
    return state.mode === 'off' || state.mode === 'stopped' ? 'inactive' : 'unknown';
  }
  return state.alarm === 'normal' ? 'secured' : 'unknown';
}

export function toDeviceStatus(device: Device): DeviceStatus {
  return {
    id: device.device_id,
    label: LABELS[device.device_id],
    value: valueOf(device),
    level: levelOf(device),
    activity: activityOf(device),
    gasValvePosition: device.device_id === 'gas' && 'position' in device.state
      ? device.state.position : undefined,
  };
}

/** 상단 배너 — 서버 연결 불가 > 최근 서버 경고 > 위험 기기 > 주의 기기 > 이상 없음 */
export function toSafetyAlert(
  server: ServerReach,
  alert: Alert | null,
  devices: DeviceStatus[] | null,
  now: number,
): SafetyAlert {
  if (server === 'unreachable') {
    return {
      level: 'warning',
      title: '서버에 연결할 수 없어요',
      description: '인터넷이나 허브 연결을 확인해 주세요',
    };
  }
  if (alert && now - Date.parse(alert.occurred_at) < ALERT_SHOW_MS) {
    return { level: 'danger', title: alert.message, description: formatAgo(alert.occurred_at, now) };
  }
  if (!devices) {
    return { level: 'warning', title: '기기 상태 확인 중', description: '잠시만 기다려 주세요' };
  }

  const danger = devices.find((d) => d.level === 'danger');
  if (danger) {
    if (danger.id === 'gas' && danger.gasValvePosition === 'open') {
      return { level: 'danger', title: '가스 누출 위험', description: '밸브를 잠가 주세요' };
    }
    return { level: 'danger', title: `${danger.label} 확인 필요`, description: `${danger.label} ${danger.value}` };
  }
  const missing = Object.keys(DEVICE_LABELS).filter((id) => id !== 'gas_sensor' && !devices.some((d) => d.id === id));
  if (missing.length) return { level: 'warning', title: '기기 상태 확인 필요', description: '일부 기기의 상태를 받지 못했어요' };
  const warnings = devices.filter((d) => d.level === 'warning');
  if (warnings.length > 0) {
    return {
      level: 'warning',
      title: '확인이 필요해요',
      description: warnings.map((d) => `${d.label} ${d.value}`).join(' · '),
    };
  }
  const gas = devices.find((d) => d.id === 'gas');
  if (gas?.gasValvePosition === 'closed') {
    return { level: 'safe', title: '가스 밸브 닫힘', description: '기기 상태 정상' };
  }
  return { level: 'safe', title: '이상 없음', description: '기기 상태 정상' };
}
