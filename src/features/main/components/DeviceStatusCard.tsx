import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import type { DeviceStatus, SafetyLevel } from '@/features/main/types';
import { useContrast, useContrastStyles } from '@/hooks/useContrast';

/**
 * 기기 상태 목록. 상태마다 아이콘(✕ / ✓ / ⚠)을 붙여 색만으로 구분하지 않게 한다.
 * 사용: <DeviceStatusCard devices={[{ id: 'gas', label: '가스', value: '꺼져 있음', level: 'safe' }]} />
 */
const ICONS: Record<SafetyLevel, { name: SymbolViewProps['name']; color: string }> = {
  danger: { name: { ios: 'xmark', android: 'close', web: 'close' }, color: colors.red.normal },
  warning: {
    name: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
    color: colors.yellow.normal,
  },
  safe: { name: { ios: 'checkmark', android: 'check', web: 'check' }, color: colors.green.normal },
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
          const icon = ICONS[device.level];
          return (
            <View key={device.id} style={styles.row}>
              <Text variant="medium18" style={styles.label}>
                {device.label}
              </Text>
              <Text variant="medium18">{device.value}</Text>
              <SymbolView name={icon.name} size={20} tintColor={contrast.color(icon.color)} />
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
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  label: {
    width: 64,
  },
});
