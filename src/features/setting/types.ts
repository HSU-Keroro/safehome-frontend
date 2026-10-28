/** 안전 루틴 한 줄 (예: 외출 루틴 — 가스·조명·도어락) */
export type RoutineSummary = {
  id: string;
  label: string;
  devices: string[];
};

/** 접근성 설정 */
export type AccessibilitySettings = {
  largeText: boolean;
  voiceGuide: boolean;
  highContrast: boolean;
};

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
