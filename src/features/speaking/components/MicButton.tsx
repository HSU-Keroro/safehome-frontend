import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';

/**
 * 원형 마이크 버튼 — 듣는 중이면 파란색으로 표시
 * 사용: <MicButton listening={listening} onPress={...} />
 */
type Props = {
  listening: boolean;
  onPress: () => void;
};

export function MicButton({ listening, onPress }: Props) {
  const styles = useContrastStyles(baseStyles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={listening ? '말하기 끝내기' : '말하기 시작'}
      accessibilityState={{ busy: listening }}
      style={({ pressed }) => [
        styles.button,
        listening && styles.listening,
        pressed && styles.pressed,
      ]}
    >
      <SymbolView
        name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }}
        size={96}
        tintColor={listening ? colors.blue.normal : colors.black.normal}
      />
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  button: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.white.darker,
    backgroundColor: colors.white.dark,
  },
  listening: {
    borderWidth: 3,
    borderColor: colors.blue.normal,
    backgroundColor: colors.blue.light,
  },
  pressed: {
    opacity: 0.6,
  },
});
