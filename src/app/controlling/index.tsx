import { router } from 'expo-router';
import { useState } from 'react';
import { ControllingScreen } from '@/features/controlling/ControllingScreen';
import type { ControlDevice, RoomFilter } from '@/features/controlling/types';

// TODO: Orange Pi 허브 기기 목록 · 제어 API 로 교체
const HUB_LABEL = 'Orange Pi 허브 연결됨 · 로컬 제어';
const DEVICES: ControlDevice[] = [
  { id: 'gas', label: '가스레인지', room: 'kitchen', on: true, onLabel: '켜짐', offLabel: '꺼짐' },
  { id: 'living-light', label: '거실 조명', room: 'living', on: false, onLabel: '켜짐', offLabel: '꺼짐' },
  { id: 'kitchen-light', label: '주방 조명', room: 'kitchen', on: true, onLabel: '켜짐', offLabel: '꺼짐' },
  { id: 'doorlock', label: '현관 도어락', room: 'entrance', on: false, onLabel: '열림', offLabel: '잠김' },
  { id: 'heater', label: '전기 난로', room: 'living', on: true, onLabel: '켜짐', offLabel: '꺼짐' },
  { id: 'curtain', label: '커튼', room: 'living', on: true, onLabel: '열림', offLabel: '닫힘' },
];

export default function Controlling() {
  const [room, setRoom] = useState<RoomFilter>('all');
  const [devices, setDevices] = useState(DEVICES);

  return (
    <ControllingScreen
      hubLabel={HUB_LABEL}
      room={room}
      devices={devices}
      onPressBack={() => router.back()}
      onChangeRoom={setRoom}
      onChangeDevice={(id, on) =>
        setDevices((prev) => prev.map((device) => (device.id === id ? { ...device, on } : device)))
      }
    />
  );
}
