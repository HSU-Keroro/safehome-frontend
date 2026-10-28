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
};
