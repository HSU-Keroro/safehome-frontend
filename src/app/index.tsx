import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { isSignedUp } from '@/stores/account';

/**
 * 앱 첫 진입 — 처음이면 회원가입, 가입했으면 메인으로
 */
export default function Index() {
  const [target, setTarget] = useState<'/main' | '/membership' | null>(null);

  useEffect(() => {
    let cancelled = false;
    isSignedUp().then((signedUp) => {
      if (!cancelled) setTarget(signedUp ? '/main' : '/membership');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 가입 여부를 읽는 동안은 스플래시 배경만 보인다
  if (!target) return null;
  return <Redirect href={target} />;
}
