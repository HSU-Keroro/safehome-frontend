import { Stack } from 'expo-router';
import { useServerSync } from '@/hooks/useServerSync';

/**
 * 메인 흐름
 *  /main  메인 (index) — 서버 경고 · 안전 상태, 안전 루틴, 기기 상태
 */
export default function MainLayout() {
  useServerSync();
  return <Stack screenOptions={{ headerShown: false }} />;
}
