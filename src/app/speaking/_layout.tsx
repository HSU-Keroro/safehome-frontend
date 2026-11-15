import { Stack } from 'expo-router';
import { useServerSync } from '@/hooks/useServerSync';

/**
 * 말로 명령하기 흐름
 *  /speaking  음성으로 명령하기 (index) — 음성 인식, 인식한 말 확인, 명령 실행
 */
export default function SpeakingLayout() {
  useServerSync();
  return <Stack screenOptions={{ headerShown: false }} />;
}
