import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrast } from '@/hooks/useContrast';

/**
 * 설정 한 줄 (회색 라벨 + 값)
 *  - value      : 글자 값. onPress 가 있으면 › 를 붙여 누를 수 있게 한다
 *  - valueColor : 값 글자색 (기본: 누를 수 있으면 회색, 아니면 검정)
 *  - children   : 스위치처럼 글자가 아닌 값
 * 사용: <SettingRow label="외출 루틴" value="가스·조명·도어락" onPress={...} />
 */
type Props = {
  label: string;
  value?: string;
  valueColor?: string;
  onPress?: () => void;
  children?: ReactNode;
};

export function SettingRow({ label, value, valueColor, onPress, children }: Props) {
  const contrast = useContrast();
  const textColor = valueColor ?? (onPress ? colors.white.darker : colors.black.normal);

  const content = (
    <>
      <Text variant="medium20" color={colors.white.darker} style={styles.label}>
        {label}
      </Text>
      <View style={styles.value}>
        {children ?? (
          <Text variant="medium20" color={textColor} style={styles.valueText}>
            {value}
          </Text>
        )}
        {onPress && (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={18}
            tintColor={contrast.color(colors.white.darker)}
          />
        )}
      </View>
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value ?? ''}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    width: 104,
  },
  value: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  valueText: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.6,
  },
});
