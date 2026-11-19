import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';
import { useLargeText } from '@/stores/settings';

/**
 * 켜짐(초록) / 꺼짐(빨강) 스위치. 색과 함께 글자를 넣어 색만으로 구분하지 않게 한다.
 * 사용: <OnOffSwitch label="큰 글자" value={on} onChange={setOn} />
 *       <OnOffSwitch label="커튼" value={open} onChange={setOpen} onLabel="열림" offLabel="닫힘" />
 */
type Props = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  onLabel?: string;
  offLabel?: string;
  /** 누를 수 없음 (예: 가스 밸브는 잠그기만 가능) */
  disabled?: boolean;
};

export function OnOffSwitch({
  label,
  value,
  onChange,
  onLabel = '켜짐',
  offLabel = '꺼짐',
  disabled,
}: Props) {
  const styles = useContrastStyles(baseStyles);
  const largeText = useLargeText();
  // Reserve the same bounded width for both states, including the longer door label.
  const longLabel = Math.max(onLabel.length, offLabel.length) > 3;
  const width = longLabel ? (largeText ? 176 : 144) : (largeText ? 112 : 96);
  return (
    <Pressable
      onPress={() => onChange(!value)}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      style={({ pressed }) => [
        styles.track,
        { width },
        value ? styles.on : styles.off,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text variant="bold20" color={colors.white.normal} numberOfLines={1} style={styles.label}>
        {value ? onLabel : offLabel}
      </Text>
      <View style={styles.thumb} />
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  track: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 36,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 6,
    alignItems: 'center',
    borderRadius: 18,
  },
  on: {
    flexDirection: 'row',
    backgroundColor: colors.green.normal,
  },
  off: {
    flexDirection: 'row-reverse',
    backgroundColor: colors.red.normal,
  },
  label: {
    flex: 1,
    textAlign: 'center',
  },
  thumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white.normal,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.4,
  },
});
