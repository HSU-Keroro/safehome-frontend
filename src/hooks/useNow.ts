import { useEffect, useState } from 'react';

/**
 * 현재 시각(ms). intervalMs 마다 다시 그린다 — 'n분 전', 남은 시간 표시용
 * 사용: const now = useNow(1000);
 */
export function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
