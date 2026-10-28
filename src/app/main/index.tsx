import { router } from 'expo-router';
import { MainScreen } from '@/features/main/MainScreen';
import type { DeviceStatus, SafetyAlert } from '@/features/main/types';

// TODO: 사용자 정보 · 기기 상태 API 로 교체
const USER_NAME = '정순옥';
const ALERT: SafetyAlert = {
  level: 'danger',
  title: '가스불 확인 필요',
  description: '가스불이 켜져있어요',
};
const DEVICES: DeviceStatus[] = [
  { id: 'gas', label: '가스', value: '켜져 있음', level: 'danger' },
  { id: 'doorlock', label: '도어락', value: '잠겨 있음', level: 'safe' },
  { id: 'heater', label: '전열', value: '안방 켜짐', level: 'warning' },
  { id: 'light', label: '조명', value: '안방 켜짐', level: 'warning' },
];

export default function Main() {
  return (
    <MainScreen
      userName={USER_NAME}
      mode="home"
      alert={ALERT}
      devices={DEVICES}
      onPressSettings={() => {
        // TODO: 설정 화면 연결
      }}
      onPressOuting={() => router.push('/outing')}
      onPressVoice={() => {
        // TODO: 음성 명령 화면 연결
      }}
      onPressDevices={() => {
        // TODO: 기기 제어 화면 연결
      }}
    />
  );
}
