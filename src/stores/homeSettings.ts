import { createStore } from '@/lib/createStore';
import { errorMessage, request } from '@/lib/http';
import { updateSettings } from '@/stores/settings';
import type { VoiceSpeed } from '@/features/setting/types';

export type RoutineName = 'leave_home' | 'sleep';
export type HomeSettings = {
  routines: Record<RoutineName, Record<string, string>>;
  voiceGuide: boolean;
  voiceSpeed: VoiceSpeed;
};
export const ROUTINE_DEVICES = [
  { id: 'gas', label: '가스 밸브', action: 'close', goal: '닫기', required: true },
  { id: 'heater', label: '전열기구', action: 'turn_off', goal: '끄기', required: true },
  { id: 'door', label: '도어락', action: 'lock', goal: '잠그기', required: true },
  { id: 'light', label: '조명', action: 'turn_off', goal: '끄기' },
  { id: 'tv', label: 'TV', action: 'turn_off', goal: '끄기' },
  { id: 'air_conditioner', label: '에어컨', action: 'turn_off', goal: '끄기' },
  { id: 'air_purifier', label: '공기청정기', action: 'turn_off', goal: '끄기' },
  { id: 'curtain', label: '커튼', action: 'close', goal: '닫기' },
  { id: 'robot_vacuum', label: '로봇청소기', action: 'turn_off', goal: '끄기' },
];
export const homeSettingsStore = createStore<{
  value: HomeSettings | null; busy: boolean; error: string | null;
}>({ value: null, busy: false, error: null });
let saving = false;
export async function loadHomeSettings() {
  if (saving || homeSettingsStore.get().busy) return;
  homeSettingsStore.set((s) => ({ ...s, busy: true, error: null }));
  try {
    const value = await request<HomeSettings>('/api/v1/home-settings');
    if (!saving) {
      homeSettingsStore.set(() => ({ value, busy: false, error: null }));
      updateSettings({ voiceGuide: value.voiceGuide, voiceSpeed: value.voiceSpeed });
    }
  } catch (e) {
    homeSettingsStore.set((s) => ({ ...s, busy: false, error: errorMessage(e) }));
  }
}
export async function saveHomeSettings(value: HomeSettings) {
  if (saving) return false;
  saving = true;
  homeSettingsStore.set((s) => ({ ...s, busy: true, error: null }));
  try {
    const saved = await request<HomeSettings>('/api/v1/home-settings', { method: 'POST', body: value });
    homeSettingsStore.set(() => ({ value: saved, busy: false, error: null }));
    updateSettings({ voiceGuide: saved.voiceGuide, voiceSpeed: saved.voiceSpeed });
    return true;
  } catch (e) {
    homeSettingsStore.set((s) => ({ ...s, busy: false, error: errorMessage(e) }));
    return false;
  } finally { saving = false; }
}
