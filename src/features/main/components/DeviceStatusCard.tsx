import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import type { DeviceStatus } from '@/features/main/types';
import { useContrast, useContrastStyles } from '@/hooks/useContrast';

/**
 * 작동 중·꺼짐·잠김을 상태 배지로 구분한다. 위험·미확인 표시는 작동 색보다 우선한다.
 * 사용: <DeviceStatusCard devices={[{ id: 'gas', label: '가스', value: '꺼져 있음', level: 'safe' }]} />
 */
type Indicator = { name: SymbolViewProps['name']; color: string; backgroundColor: string };
const INDICATORS: Record<NonNullable<DeviceStatus['activity']> | 'danger' | 'warning', Indicator> = {
  active: { name: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
    color: colors.blue.normal, backgroundColor: colors.blue.light },
  inactive: { name: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' },
    color: colors.white.darker, backgroundColor: colors.black.light },
  secured: { name: { ios: 'lock.fill', android: 'lock', web: 'lock' },
    color: colors.green.normal, backgroundColor: colors.green.light },
  idle: { name: { ios: 'moon.fill', android: 'bedtime', web: 'bedtime' },
    color: colors.white.darker, backgroundColor: colors.black.light },
  paused: { name: { ios: 'pause.fill', android: 'pause', web: 'pause' },
    color: colors.white.darker, backgroundColor: colors.black.light },
  unknown: { name: { ios: 'questionmark.circle', android: 'help_outline', web: 'help_outline' },
    color: colors.yellow.darker, backgroundColor: colors.yellow.light },
  danger: { name: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
    color: colors.red.normal, backgroundColor: colors.red.light },
  warning: { name: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
    color: colors.yellow.darker, backgroundColor: colors.yellow.light },
};

type Props = {
  devices: DeviceStatus[];
};

export function DeviceStatusCard({ devices }: Props) {
  const styles = useContrastStyles(baseStyles);
  const contrast = useContrast();
  return (
    <View style={styles.card}>
      <Text variant="medium22">기기 상태</Text>
      <View style={styles.list}>
        {devices.map((device) => {
          const indicator = INDICATORS[device.level === 'safe' ? device.activity ?? 'unknown' : device.level];
          return (
            <View key={device.id} style={styles.row}>
              <Text variant="medium18" style={styles.label}>
                {device.label}
              </Text>
              <View style={[styles.badge, contrast.style({ backgroundColor: indicator.backgroundColor })]}>
                <SymbolView name={indicator.name} size={20} tintColor={contrast.color(indicator.color)} />
                <Text variant="semibold18" color={indicator.color} style={styles.value}>{device.value}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  card: {
    gap: 16,
    padding: 20,
    borderWidth: 2,
    borderRadius: 8,
    borderColor: colors.black.normal,
    backgroundColor: colors.white.normal,
  },
  list: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    flex: 1,
    minWidth: 64,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  value: {
    flexShrink: 1,
  },
});
