import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { DeviceStatusCard } from '@/features/main/components/DeviceStatusCard';
import { RoutineButton } from '@/features/main/components/RoutineButton';
import { SafetyBanner } from '@/features/main/components/SafetyBanner';
import type { DeviceStatus, HomeMode, SafetyAlert } from '@/features/main/types';
import { useContrastStyles } from '@/hooks/useContrast';

const MODES = {
  home: { label: '칩거 중', icon: { ios: 'house.fill', android: 'home', web: 'home' } },
  outing: {
    label: '외출 중',
    icon: { ios: 'figure.walk', android: 'directions_walk', web: 'directions_walk' },
  },
} as const;

type Props = {
  userName: string;
  mode: HomeMode;
  alert: SafetyAlert;
  devices: DeviceStatus[];
  onPressSettings: () => void;
  onPressOuting: () => void;
  onPressSleep: () => void;
  onPressStatus: () => void;
  onPressVoice: () => void;
  onPressDevices: () => void;
};

export function MainScreen({
  userName,
  mode,
  alert,
  devices,
  onPressSettings,
  onPressOuting,
  onPressSleep,
  onPressStatus,
  onPressVoice,
  onPressDevices,
}: Props) {
  const styles = useContrastStyles(baseStyles);
  const modeInfo = MODES[mode];

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text variant="bold26" style={styles.flex}>
              {userName}님, 환영합니다.
            </Text>
            <Pressable
              onPress={onPressSettings}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="설정"
              style={({ pressed }) => pressed && styles.pressed}
            >
              <SymbolView
                name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
                size={32}
                tintColor={colors.black.normal}
              />
            </Pressable>
          </View>

          <View style={styles.modeRow}>
            <SymbolView name={modeInfo.icon} size={28} tintColor={colors.black.normal} />
            <Text variant="semibold22">{modeInfo.label}</Text>
          </View>
        </View>

        <SafetyBanner alert={alert} />

        <View style={styles.section}>
          <Text variant="bold24">안전 루틴</Text>
          <RoutineButton label="외출 준비하기" onPress={onPressOuting} />
          <RoutineButton label="취침 준비하기" onPress={onPressSleep} />
          <RoutineButton label="전체 상태 확인" onPress={onPressStatus} />
          <RoutineButton label="말로 명령하기" onPress={onPressVoice} />
          <RoutineButton label="기기 제어하기" onPress={onPressDevices} />
        </View>

        <DeviceStatusCard devices={devices} />
      </ScrollView>
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    padding: 24,
    gap: 28,
  },
  header: {
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  section: {
    gap: 16,
  },
  pressed: {
    opacity: 0.6,
  },
});
