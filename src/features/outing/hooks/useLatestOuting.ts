import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getLatestRoutine } from '@/lib/api';
import { ApiError } from '@/lib/http';
import type { RoutineResult } from '@/types/api';

/** 기록 없음(404)은 오류가 아니라 empty */
export type LatestOuting =
  | { kind: 'loading' }
  | { kind: 'empty' }
  | { kind: 'error' }
  | { kind: 'loaded'; result: RoutineResult };

/**
 * 가장 최근에 끝난 외출 점검 (GET /api/v1/routines/latest?type=leave_home)
 * 화면에 들어올 때마다 다시 읽는다. 새 점검을 시작하지 않는다
 * 사용: const latest = useLatestOuting();
 */
export function useLatestOuting() {
  const [latest, setLatest] = useState<LatestOuting>({ kind: 'loading' });

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getLatestRoutine('leave_home')
        .then((result): LatestOuting => ({ kind: 'loaded', result }))
        .catch((e): LatestOuting => {
          if (e instanceof ApiError && e.code === 'ROUTINE_RESULT_NOT_FOUND') return { kind: 'empty' };
          return { kind: 'error' };
        })
        .then((next) => {
          if (!cancelled) setLatest(next);
        });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  return latest;
}
