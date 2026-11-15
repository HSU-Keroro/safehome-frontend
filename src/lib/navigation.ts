import { router } from 'expo-router';

/** 뒤로 가기. 주소로 바로 열어서 돌아갈 화면이 없으면 메인으로 */
export function goBackOrMain() {
  if (router.canGoBack()) router.back();
  else router.replace('/main');
}
