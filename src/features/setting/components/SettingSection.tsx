import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 설정 카드 (제목 + 항목 목록)
 * 사용: <SettingSection title="접근성">...</SettingSection>
 */
type Props = {
  title: string;
  children: ReactNode;
};

export function SettingSection({ title, children }: Props) {
  return (
    <View style={styles.card}>
      <Text variant="bold24">{title}</Text>
      <View style={styles.list}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    padding: 20,
    borderWidth: 2,
    borderRadius: 8,
    borderColor: colors.white.dark,
    backgroundColor: colors.white.normal,
  },
  list: {
    gap: 12,
  },
});
