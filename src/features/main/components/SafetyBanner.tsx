import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrast } from '@/hooks/useContrast';
import type { SafetyAlert, SafetyLevel } from '@/features/main/types';

/**
 * 현재 안전 상태 배너 (색 + 아이콘 + 글자 병행)
 * 사용: <SafetyBanner alert={{ level: 'danger', title: '...', description: '...' }} />
 */
const TONES: Record<SafetyLevel, { backgroundColor: string; borderColor: string; icon: number }> = {
  danger: {
    backgroundColor: colors.red.light,
    borderColor: colors.red.normal,
    icon: require('@assets/images/icons/siren.png'),
  },
  warning: {
    backgroundColor: colors.yellow.light,
    borderColor: colors.yellow.normal,
    icon: require('@assets/images/icons/caution.png'),
  },
  safe: {
    backgroundColor: colors.green.light,
    borderColor: colors.green.normal,
    icon: require('@assets/images/icons/safe.png'),
  },
};

type Props = {
  alert: SafetyAlert;
};

export function SafetyBanner({ alert }: Props) {
  const { icon, ...colorTone } = TONES[alert.level];
  const tone = useContrast().style(colorTone);

  return (
    <View style={[styles.banner, tone]} accessibilityRole="alert">
      <Image source={icon} style={styles.icon} contentFit="contain" />
      <View style={styles.texts}>
        <Text variant="bold28">{alert.title}</Text>
        <Text variant="regular15" color={colors.white.darker}>
          {alert.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderRadius: 8,
  },
  icon: {
    width: 64,
    height: 64,
  },
  texts: {
    flex: 1,
    gap: 6,
  },
});
