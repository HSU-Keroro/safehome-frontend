import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import type { AccessibilitySettings, VoiceSpeed } from '@/features/setting/types';
import { createStore } from '@/lib/createStore';

/** 기기에 저장하는 앱 설정 (서버 API 없음) */
export type AppSettings = AccessibilitySettings & {
  voiceSpeed: VoiceSpeed;
};

const STORAGE_KEY = 'safehome:settings';

// 큰 글자는 꺼진 상태가 기본 — 피그마 기본 크기로 보이게
const DEFAULTS: AppSettings = {
  largeText: false,
  highContrast: false,
  voiceGuide: true,
  voiceSpeed: 'slow',
};

export const settingsStore = createStore<AppSettings>(DEFAULTS);

let loading: Promise<void> | null = null;
// 불러오기 전에 사용자가 바꿨으면 저장된 값으로 덮어쓰지 않는다
let changedBeforeLoad = false;

/** 저장된 설정 불러오기. 여러 번 불러도 한 번만 읽는다 */
export function loadSettings() {
  loading ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((raw) => {
      if (!raw || changedBeforeLoad) return;
      settingsStore.set(() => ({ ...DEFAULTS, ...JSON.parse(raw) }));
    })
    .catch((e) => console.warn('[settings] 불러오기 실패', e));
  return loading;
}

/**
 * 큰 글자 설정. 저장된 설정을 아직 안 읽었으면 읽기 시작한다
 * 사용: const largeText = useLargeText();
 */
export function useLargeText() {
  useEffect(() => {
    loadSettings();
  }, []);
  return settingsStore.useSelector((s) => s.largeText);
}

/** 설정 바꾸기 — 바로 반영하고 기기에도 저장 */
export function updateSettings(changes: Partial<AppSettings>) {
  changedBeforeLoad = true;
  settingsStore.set((prev) => ({ ...prev, ...changes }));
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settingsStore.get())).catch((e) =>
    console.warn('[settings] 저장 실패', e),
  );
}
