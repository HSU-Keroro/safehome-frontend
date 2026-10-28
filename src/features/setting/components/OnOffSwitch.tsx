import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 켜짐(초록) / 꺼짐(빨강) 스위치. 색과 함께 글자를 넣어 색만으로 구분하지 않게 한다.
 * 사용: <OnOffSwitch label="큰 글자" value={on} onChange={setOn} />
 */
type Props = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

export function OnOffSwitch({ label, value, onChange }: Props) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [styles.track, value ? styles.on : styles.off, pressed && styles.pressed]}
    >
      <Text variant="bold20" color={colors.white.normal} style={styles.label}>
        {value ? '켜짐' : '꺼짐'}
      </Text>
      <View style={styles.thumb} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 96,
    height: 36,
    paddingHorizontal: 4,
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
});
