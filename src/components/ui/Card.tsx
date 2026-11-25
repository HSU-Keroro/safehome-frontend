import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/constants/Colors';
import { useContrast } from '@/hooks/useContrast';

/**
 * 테두리 있는 박스
 * 사용: <Card tone="success">...</Card>
 */
export type CardTone = 'default' | 'success' | 'danger' | 'warning' | 'info' | 'muted';

const TONES: Record<CardTone, { backgroundColor: string; borderColor: string }> = {
  default: { backgroundColor: colors.white.normal, borderColor: colors.white.darkHover },
  success: { backgroundColor: colors.green.light, borderColor: colors.green.normal },
  danger: { backgroundColor: colors.red.light, borderColor: colors.red.normal },
  warning: { backgroundColor: colors.box.background, borderColor: colors.box.border },
  info: { backgroundColor: colors.blue.light, borderColor: colors.blue.normalHover },
  muted: { backgroundColor: colors.black.light, borderColor: colors.white.darkHover },
};

type Props = {
  tone?: CardTone;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Card({ tone = 'default', children, style }: Props) {
  const contrast = useContrast();
  return <View style={[styles.card, contrast.style(TONES[tone]), style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 10,
  },
});
