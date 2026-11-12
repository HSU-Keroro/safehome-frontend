/** 안전 루틴 한 줄 (예: 외출 루틴 — 가스·조명·도어락) */
export type RoutineSummary = {
  id: string;
  label: string;
  devices: string[];
};

/** 접근성 설정 (켜짐 / 꺼짐) */
export type AccessibilitySettings = {
  largeText: boolean;
  highContrast: boolean;
  voiceGuide: boolean;
};

/** 음성 안내 속도 */
export type VoiceSpeed = 'slow' | 'normal' | 'fast';

/** 설정 화면에 보여줄 개인 정보 */
export type UserProfile = {
  name: string;
  address: string;
  postcode: string;
  birthYear: number;
  height: number;
  weight: number;
  medicalHistory: string;
};

/** 보호자 연락처 */
export type Guardian = {
  name: string;
  phone: string;
};
