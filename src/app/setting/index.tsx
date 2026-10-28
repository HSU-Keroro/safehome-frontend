import { router } from 'expo-router';
import { useState } from 'react';
import { SettingScreen } from '@/features/setting/SettingScreen';
import type { AccessibilitySettings, RoutineSummary, UserProfile } from '@/features/setting/types';

// TODO: 사용자 정보 · 설정 API 로 교체
const ROUTINES: RoutineSummary[] = [
  { id: 'outing', label: '외출 루틴', devices: ['가스', '조명', '도어락'] },
  { id: 'sleep', label: '취침 루틴', devices: ['조명', '전열기구', '도어락'] },
];
const PROFILE: UserProfile = {
  name: '정순옥',
  address: '사랑시 고백구 행복동 222길',
  postcode: '12345',
  birthYear: 1234,
  height: 123,
  weight: 123,
  medicalHistory: '',
};

export default function Setting() {
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    largeText: true,
    voiceGuide: false,
    highContrast: true,
  });

  return (
    <SettingScreen
      routines={ROUTINES}
      accessibility={accessibility}
      voiceRecordLabel="저장 안 함"
      profile={PROFILE}
      onPressBack={() => router.back()}
      onPressRoutine={() => {
        // TODO: 루틴 편집 화면 연결
      }}
      onChangeAccessibility={(key, value) => setAccessibility((prev) => ({ ...prev, [key]: value }))}
      onPressVoiceRecord={() => {
        // TODO: 음성 기록 보관 설정 화면 연결
      }}
    />
  );
}
