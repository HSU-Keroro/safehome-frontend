import type { DeviceInput } from '@/types/api';

/** 방 구분 */
export type Room = 'living' | 'kitchen' | 'entrance';

/** 상단 탭 — 전체 또는 방 하나 */
export type RoomFilter = 'all' | Room;

/** 제어할 기기 한 줄 (예: 현관 도어락 — 잠김 / 열림) */
export type ControlDevice = {
  id: string;
  label: string;
  room: Room;
  on: boolean;
  onLabel: string;
  offLabel: string;
  /** 지금 누를 수 없음 — 허용되지 않은 방향, 연결 끊김, 요청 처리 중 */
  disabled?: boolean;
  stateLabel?: string;
  actions?: { label: string; input: DeviceInput }[];
};
