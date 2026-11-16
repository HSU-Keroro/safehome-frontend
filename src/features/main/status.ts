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
 * 메인은 '(모의값)' 표시를 빼고, 센서로 확인한 것과 구분해야 하는 '(장치 보고)'만 붙인다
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

export function toDeviceStatus(device: Device): DeviceStatus {
  return {
    id: device.device_id,
    label: LABELS[device.device_id],
    value: valueOf(device),
    level: levelOf(device),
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
  return { level: 'safe', title: '이상 없음', description: '모든 기기가 안전해요' };
}
