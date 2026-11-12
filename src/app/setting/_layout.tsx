import { Stack } from 'expo-router';

/**
 * 설정 흐름
 *  /setting  설정 (index) — 안전 루틴, 접근성, 데이터 관리, 개인 정보, 보호자 연락처
 */
export default function SettingLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}