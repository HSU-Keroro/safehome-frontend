import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { devicesStore, refreshDevices } from '@/stores/devices';

/**
 * 기기 목록 (저장된 마지막 보고값). 화면에 들어올 때마다 다시 불러오고, WS 이벤트로도 갱신된다
 * 사용: const { devices, loading, error } = useDevices();
 */
export function useDevices() {
  const state = devicesStore.useSelector((s) => s);

  useFocusEffect(
    useCallback(() => {
      refreshDevices();
    }, []),
  );

  return state;
}
