import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text variant="black36" color={colors.splash.text}>
        안녕하세요 👋
      </Text>
      <Text variant="regular16" color={colors.white.darkActive}>
        폰트랑 컬러 세팅 테스트 화면이에요
      </Text>

      <View style={styles.box}>
        <Text variant="semibold18" color={colors.box.text}>
          Box 컬러
        </Text>
        <Text variant="regular15" color={colors.box.text}>
          Pretendard Regular 15
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: pressed ? colors.blue.normalActive : colors.blue.normal },
        ]}
      >
        <Text variant="bold16" color={colors.white.normal}>
          눌러보세요
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: colors.splash.background,
  },
  box: {
    width: '100%',
    padding: 20,
    gap: 4,
    borderRadius: 12,
    backgroundColor: colors.box.background,
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
});