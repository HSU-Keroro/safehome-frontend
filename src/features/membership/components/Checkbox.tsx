import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';

/**
 * 체크박스 + 라벨
 *  - emphasized : 큰 글씨 (약관 전체 동의)
 * 사용: <Checkbox label="..." checked={v} onChange={setV} />
 */
type Props = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  emphasized?: boolean;
};

export function Checkbox({ label, checked, onChange, emphasized }: Props) {
  const styles = useContrastStyles(baseStyles);
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      hitSlop={8}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <View style={styles.check} /> : null}
      </View>
      <Text
        variant={emphasized ? 'semibold20' : 'semibold16'}
        color={emphasized ? colors.black.normal : colors.white.darker}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderRadius: 4,
    borderColor: colors.white.darkActive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    borderColor: colors.orange.normal,
    backgroundColor: colors.orange.normal,
  },
  // 테두리 두 변을 45도 돌려 체크 모양을 만든다
  check: {
    width: 6,
    height: 11,
    marginTop: -2,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.white.normal,
    transform: [{ rotate: '45deg' }],
  },
});
