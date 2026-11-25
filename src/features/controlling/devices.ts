import policy from '@/constants/device-policy.json';
import type { ControlDevice, Room } from '@/features/controlling/types';
import type { Device, DeviceId, DeviceInput } from '@/types/api';
import { DEVICE_LABELS, describeState } from '@/utils/device';

// API 에는 방 정보가 없어 앱에서 정해 둔다
const ROOMS: Record<DeviceId, Room> = {
  gas: 'kitchen',
  light: 'living',
  heater: 'living',
  door: 'entrance',
  air_conditioner: 'living', tv: 'living', air_purifier: 'living', curtain: 'living', robot_vacuum: 'living',
};

const isControllable = (id: Device['device_id']): id is DeviceId => Object.hasOwn(policy.devices, id);

/** 스위치가 켜짐(초록) 쪽인지. 값을 모르면 null */
function isOn(device: Device): boolean | null {
  const { state } = device;
  if ('position' in state) return state.position === 'unknown' ? null : state.position === 'open';
  if ('power' in state) return state.power === 'unknown' ? null : state.power === 'on';
  if ('mode' in state) return state.mode === 'unknown' ? null : state.mode === 'cleaning';
  if ('lock' in state) return state.lock === 'unknown' ? null : state.lock === 'unlocked';
  return null;
}

/**
 * API 기기 → 기기 제어 화면의 한 줄
 * 스위치는 허용된 방향으로만 누를 수 있다 — 가스 밸브는 잠그기, 전열기구는 끄기, 도어락은 잠그기만
 */
export function toControlDevice(device: Device, busy: boolean): ControlDevice | null {
  const { device_id } = device;
  if (!isControllable(device_id)) return null; // 가스 감지기는 보기 전용이라 제어 화면에 없다

  const on = isOn(device);
  // 위험 기기는 안전 방향만 허용한다.
  const canToggle = !['gas', 'heater', 'door'].includes(device_id) || on === true;

  let label = DEVICE_LABELS[device_id];
  if (!device.online) label += ' (연결 끊김)';
  else if (device.freshness !== 'fresh') label += ' (오래된 정보)';

  const [onLabel, offLabel] =
    device_id === 'door'
      ? ['잠금 해제', '잠김']
      : (device_id === 'gas' || device_id === 'curtain')
        ? ['열림', '닫힘']
        : ['켜짐', '꺼짐'];

  return {
    id: device_id,
    label,
    room: ROOMS[device_id],
    on: on === true,
    onLabel,
    offLabel: on === null ? '모름' : offLabel,
    disabled: busy || !device.online || device.freshness !== 'fresh' || on === null || !canToggle,
    actions: device_id === 'robot_vacuum' ? [
      { label: '청소 시작', input: { type: 'device', device_id, action: 'start' } },
      { label: '일시정지', input: { type: 'device', device_id, action: 'pause' } },
      { label: '현재 위치 정지', input: { type: 'device', device_id, action: 'stop' } },
      { label: '전원 끄기', input: { type: 'device', device_id, action: 'turn_off' } },
      { label: '충전대 복귀', input: { type: 'device', device_id, action: 'return_to_base' } },
    ] : undefined,
    stateLabel: device_id === 'robot_vacuum' ? describeState(device.state) : undefined,
  };
}

/** 스위치를 눌렀을 때 보낼 요청 */
export function toggleInput(id: DeviceId, nextOn: boolean): DeviceInput {
  switch (id) {
    case 'air_conditioner':
    case 'tv':
    case 'air_purifier':
      return { type: 'device', device_id: id, action: nextOn ? 'turn_on' : 'turn_off' };
    case 'curtain':
      return { type: 'device', device_id: id, action: nextOn ? 'open' : 'close' };
    case 'robot_vacuum':
      return { type: 'device', device_id: id, action: nextOn ? 'start' : 'turn_off' };
    case 'light':
      return { type: 'device', device_id: 'light', action: nextOn ? 'turn_on' : 'turn_off' };
    case 'gas':
      return { type: 'device', device_id: 'gas', action: 'close' };
    case 'heater':
      return { type: 'device', device_id: 'heater', action: 'turn_off' };
    case 'door':
      return { type: 'device', device_id: 'door', action: 'lock' };
  }
}
