import { useEffect } from 'react';
import { toHighContrast } from '@/constants/contrast';
import { loadSettings, settingsStore } from '@/stores/settings';

type Style = Record<string, unknown>;

/** 스타일 객체의 색 속성(color, borderColor, backgroundColor 등)을 고대비 색으로 */
function contrastStyle<T>(style: T): T {
  if (!style || typeof style !== 'object' || Array.isArray(style)) return style;
  const next: Style = { ...(style as Style) };
  for (const [key, value] of Object.entries(next)) {
    if (key.endsWith('Color') && typeof value === 'string') next[key] = toHighContrast(value, key);
  }
  return next as T;
}

// 같은 StyleSheet 은 한 번만 바꾼다
const sheetCache = new WeakMap<object, object>();

function contrastSheet<T extends Record<string, object>>(sheet: T): T {
  const cached = sheetCache.get(sheet);
  if (cached) return cached as T;
  const next = Object.fromEntries(
    Object.entries(sheet).map(([name, style]) => [name, contrastStyle(style)]),
  ) as T;
  sheetCache.set(sheet, next);
  return next;
}

/** 고대비 화면 설정. 저장된 설정을 아직 안 읽었으면 읽기 시작한다 */
export function useHighContrast() {
  useEffect(() => {
    loadSettings();
  }, []);
  return settingsStore.useSelector((s) => s.highContrast);
}

/**
 * 고대비 설정에 따라 색을 바꿔 준다
 * 사용: const contrast = useContrast();
 *       <SymbolView tintColor={contrast.color(colors.yellow.normal)} />
 *       <View style={contrast.style(TONES[tone])} />
 */
export function useContrast() {
  const highContrast = useHighContrast();
  return {
    color: (color: string, prop?: string) => (highContrast ? toHighContrast(color, prop) : color),
    style: <T>(style: T) => (highContrast ? contrastStyle(style) : style),
  };
}

/**
 * StyleSheet 의 색을 고대비 설정에 맞게
 * 사용: const styles = useContrastStyles(baseStyles);
 */
export function useContrastStyles<T extends Record<string, object>>(sheet: T): T {
  const highContrast = useHighContrast();
  return highContrast ? contrastSheet(sheet) : sheet;
}
