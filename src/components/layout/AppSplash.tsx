import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 앱 시작 스플래시 — 캐릭터 + "헬로시니"
 */
const SPLASH_IMAGE = require('@assets/images/icon.png');
const IMAGE_WIDTH = 220; // app.json 의 imageWidth 와 맞추기

// 이미지 원본 비율 (세로 / 가로). 크기를 못 읽으면 정사각형으로
const asset = Asset.fromModule(SPLASH_IMAGE);
const RATIO = asset.width && asset.height ? asset.height / asset.width : 1;

export function AppSplash() {
  return (
    <View style={styles.container}>
      <Image
        source={SPLASH_IMAGE}
        style={{ width: IMAGE_WIDTH, height: IMAGE_WIDTH * RATIO }}
        contentFit="contain"
      />
      <Text variant="black48" color={colors.splash.text}>
        헬로시니
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    backgroundColor: colors.splash.background,
  },
});