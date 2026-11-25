import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import type { RoomFilter } from '@/features/controlling/types';
import { useContrastStyles } from '@/hooks/useContrast';

const TABS: { key: RoomFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'living', label: '거실' },
  { key: 'kitchen', label: '주방' },
  { key: 'entrance', label: '현관' },
];

/**
 * 방 선택 탭 (회색 배경, 선택된 탭은 굵은 글자)
 * 사용: <RoomTabs value={room} onChange={setRoom} />
 */
type Props = {
  value: RoomFilter;
  onChange: (value: RoomFilter) => void;
};

export function RoomTabs({ value, onChange }: Props) {
  const styles = useContrastStyles(baseStyles);
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {TABS.map(({ key, label }) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Text variant={selected ? 'bold20' : 'regular20'}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    borderRadius: 6,
    backgroundColor: colors.black.light,
  },
  tab: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
