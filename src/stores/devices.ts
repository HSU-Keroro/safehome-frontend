import { getDevices } from '@/lib/api';
import { createStore } from '@/lib/createStore';
import { errorMessage } from '@/lib/http';
import type { Device } from '@/types/api';

type DevicesState = {
  /** 아직 한 번도 못 불러왔으면 null */
  devices: Device[] | null;
  loading: boolean;
  error: string | null;
};

export const devicesStore = createStore<DevicesState>({ devices: null, loading: false, error: null });

let inFlight: Promise<void> | null = null;
let again = false;

/** GET /api/v1/devices. 불러오는 중에 또 부르면 끝난 뒤 한 번 더 부른다 */
export function refreshDevices(): Promise<void> {
  if (inFlight) {
    again = true;
    return inFlight;
  }
  devicesStore.set((s) => ({ ...s, loading: true }));
  inFlight = getDevices()
    .then(({ devices }) => {
      devicesStore.set(() => ({ devices: devices ?? [], loading: false, error: null }));
    })
    .catch((e) => {
      devicesStore.set((s) => ({ ...s, loading: false, error: errorMessage(e) }));
    })
    .finally(() => {
      inFlight = null;
      if (again) {
        again = false;
        refreshDevices();
      }
    });
  return inFlight;
}

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

/** WS device.updated 가 연달아 와도 한 번만 다시 부른다 */
export function scheduleDevicesRefresh(delayMs = 300) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(refreshDevices, delayMs);
}
