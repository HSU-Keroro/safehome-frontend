import { Stack } from 'expo-router';

/**
 * 기기 제어하기 흐름
 *  /controlling  기기 제어 (index) — 방별 탭, 기기 켜기·끄기
 */
export default function ControllingLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
