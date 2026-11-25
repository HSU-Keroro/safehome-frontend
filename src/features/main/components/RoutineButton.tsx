import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';

/**
 * 안전 루틴 버튼 (크림 배경 + 갈색 테두리)
 * 사용: <RoutineButton label="외출 준비하기" onPress={...} />
 */
type Props = {
  label: string;
  onPress?: () => void;
};

export function RoutineButton({ label, onPress }: Props) {
  const styles = useContrastStyles(baseStyles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text variant="bold24">{label}</Text>
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  button: {
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 8,
    borderColor: colors.box.text,
    backgroundColor: colors.box.background,
  },
  pressed: {
    opacity: 0.6,
  },
});
