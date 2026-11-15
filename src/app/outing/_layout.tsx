import { Stack } from 'expo-router';
import { useServerSync } from '@/hooks/useServerSync';

/**
 * 외출 점검 흐름
 *  /outing           준비 (index)
 *  /outing/progress  점검 중
 *  /outing/danger    위험 근거
 *  /outing/partial   부분 실패
 *  /outing/done      점검 끝
 */
export default function OutingLayout() {
  useServerSync();
  return <Stack screenOptions={{ headerShown: false }} />;
}
