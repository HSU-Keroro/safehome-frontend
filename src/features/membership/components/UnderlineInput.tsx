import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 밑줄만 있는 입력칸. 오른쪽에 단위(cm, kg, 만 n세)를 붙일 수 있다.
 * 사용: <UnderlineInput value={...} onChangeText={...} unit="cm" />
 */
type Props = Omit<TextInputProps, 'style'> & {
  unit?: string;
  style?: StyleProp<ViewStyle>;
};

export function UnderlineInput({ unit, style, ...rest }: Props) {
  return (
    <View style={[styles.container, style]}>
      <TextInput style={styles.input} placeholderTextColor={colors.white.darkActive} {...rest} />
      {unit ? (
        <Text variant="semibold16" color={colors.white.darkActive}>
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: colors.white.darkActive,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: 'Pretendard-Regular',
    fontSize: 16,
    color: colors.black.normal,
  },
});
