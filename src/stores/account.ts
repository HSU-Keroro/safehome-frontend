import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 회원가입 여부 (기기에 저장)
 * TODO: 회원가입 · 로그인 API 가 생기면 서버 기준으로 교체
 */
const SIGNED_UP_KEY = 'safehome:signedUp';

export async function isSignedUp() {
  try {
    return (await AsyncStorage.getItem(SIGNED_UP_KEY)) === 'true';
  } catch (e) {
    console.warn('[account] 가입 여부 읽기 실패', e);
    return false;
  }
}

export async function markSignedUp() {
  try {
    await AsyncStorage.setItem(SIGNED_UP_KEY, 'true');
  } catch (e) {
    console.warn('[account] 가입 여부 저장 실패', e);
  }
}
