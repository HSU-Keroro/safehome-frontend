import { Stack } from 'expo-router';

/**
 * 메인 흐름
 *  /main  메인 (index) — 안전 상태, 안전 루틴, 기기 상태
 */
export default function MainLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
