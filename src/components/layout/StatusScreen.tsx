import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 캐릭터 + 안내 문구 전체 화면 (404, 오류 등)
 * 사용: <StatusScreen image={require('@assets/images/sad.png')} message="..." />
 */
type Props = {
  image: ImageSource | number;
  message: string;
};

export function StatusScreen({ image, message }: Props) {
  return (
    <View style={styles.container}>
      <Image source={image} style={styles.image} contentFit="contain" />
      <Text variant="bold22" color={colors.splash.text} style={styles.message}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 24,
    backgroundColor: colors.splash.background,
  },
  image: {
    width: 200,
    height: 200,
  },
  message: {
    textAlign: 'center',
  },
});