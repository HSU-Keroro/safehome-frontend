import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrast } from '@/hooks/useContrast';

/**
 * 큰 버튼
 *  - primary   : 검정 배경 (주요 행동)
 *  - secondary : 회색 배경
 *  - outline   : 흰 배경 + 테두리
 *  - accent    : 주황 배경 (회원가입 등)
 * 사용: <Button label="완료" onPress={...} />
 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'accent';

const VARIANTS: Record<
  ButtonVariant,
  { container: ViewStyle; pressed?: ViewStyle; textColor: string }
> = {
  primary: {
    container: { backgroundColor: colors.black.normal },
    textColor: colors.white.normal,
  },
  secondary: {
    container: {
      backgroundColor: colors.white.dark,
      borderWidth: 1.5,
      borderColor: colors.white.darker,
    },
    textColor: colors.black.normal,
  },
  outline: {
    container: {
      backgroundColor: colors.white.normal,
      borderWidth: 1.5,
      borderColor: colors.white.darker,
    },
    textColor: colors.black.normal,
  },
  accent: {
    container: { backgroundColor: colors.orange.normal },
    pressed: { backgroundColor: colors.orange.normalActive },
    textColor: colors.white.normal,
  },
};

type Props = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'primary', disabled, style }: Props) {
  const v = VARIANTS[variant];
  const contrast = useContrast();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        contrast.style(v.container),
        pressed && (contrast.style(v.pressed) ?? styles.pressed),
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text variant="bold24" color={v.textColor}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.4,
  },
});
