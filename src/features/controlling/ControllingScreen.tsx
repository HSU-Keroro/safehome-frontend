import type { DeviceInput } from '@/types/api';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { DeviceRow } from '@/features/controlling/components/DeviceRow';
import { RoomTabs } from '@/features/controlling/components/RoomTabs';
import type { ControlDevice, RoomFilter } from '@/features/controlling/types';
import { useContrastStyles } from '@/hooks/useContrast';

type Props = {
  hubLabel: string;
  room: RoomFilter;
  devices: ControlDevice[];
  onPressBack: () => void;
  onChangeRoom: (room: RoomFilter) => void;
  onChangeDevice: (id: string, on: boolean) => void;
  onAction: (input: DeviceInput) => void;
};

export function ControllingScreen({
  hubLabel,
  room,
  devices,
  onPressBack,
  onChangeRoom,
  onChangeDevice,
  onAction,
}: Props) {
  const styles = useContrastStyles(baseStyles);
  const visibleDevices = room === 'all' ? devices : devices.filter((device) => device.room === room);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.intro}>
          <View style={styles.header}>
            <Pressable
              onPress={onPressBack}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              style={({ pressed }) => pressed && styles.pressed}
            >
              <SymbolView
                name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
                size={32}
                tintColor={colors.black.normal}
              />
            </Pressable>
            <Text variant="bold28">기기 제어</Text>
          </View>

          <View style={styles.hubRow}>
            <View style={styles.dot} />
            <Text variant="regular16">{hubLabel}</Text>
          </View>
        </View>

        <RoomTabs value={room} onChange={onChangeRoom} />

        <Card style={styles.list}>
          {visibleDevices.map((device) => (
            <DeviceRow key={device.id} device={device} onAction={onAction} onChange={(on) => onChangeDevice(device.id, on)} />
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 24,
    gap: 20,
  },
  intro: {
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.black.normal,
  },
  list: {
    gap: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
