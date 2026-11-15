import type { ControlDevice, Room } from '@/features/controlling/types';
import type { Device, DeviceId, DeviceInput } from '@/types/api';
import { DEVICE_LABELS } from '@/utils/device';

// API 에는 방 정보가 없어 앱에서 정해 둔다
const ROOMS: Record<DeviceId, Room> = {
  gas: 'kitchen',
  light: 'living',
  heater: 'living',
  door: 'entrance',
};

const isControllable = (id: Device['device_id']): id is DeviceId => id !== 'gas_sensor';

/** 스위치가 켜짐(초록) 쪽인지. 값을 모르면 null */
function isOn(device: Device): boolean | null {
  const { state } = device;
  if ('position' in state) return state.position === 'unknown' ? null : state.position === 'open';
  if ('power' in state) return state.power === 'unknown' ? null : state.power === 'on';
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
  // 조명은 양쪽 모두, 나머지는 켜짐(열림) → 꺼짐(잠김) 쪽만
  const canToggle = device_id === 'light' || on === true;

  let label = DEVICE_LABELS[device_id];
  if (!device.online) label += ' (연결 끊김)';
  else if (device.freshness !== 'fresh') label += ' (오래된 정보)';

  const [onLabel, offLabel] = device_id === 'gas' || device_id === 'door' ? ['열림', '잠김'] : ['켜짐', '꺼짐'];

  return {
    id: device_id,
    label,
    room: ROOMS[device_id],
    on: on === true,
    onLabel,
    offLabel: on === null ? '모름' : offLabel,
    disabled: busy || !device.online || !canToggle,
  };
}

/** 스위치를 눌렀을 때 보낼 요청 */
export function toggleInput(id: DeviceId, nextOn: boolean): DeviceInput {
  switch (id) {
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
