import { Stack } from 'expo-router';
import { useServerSync } from '@/hooks/useServerSync';

/**
 * 기기 제어하기 흐름
 *  /controlling  기기 제어 (index) — 기기 상태, 허용된 동작만 제어, 최신 상태 요청
 */
export default function ControllingLayout() {
  useServerSync();
  return <Stack screenOptions={{ headerShown: false }} />;
}
