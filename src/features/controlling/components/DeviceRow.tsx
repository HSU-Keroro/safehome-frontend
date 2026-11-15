import { StyleSheet, View } from 'react-native';
import { OnOffSwitch } from '@/components/ui/OnOffSwitch';
import { Text } from '@/components/ui/Text';
import type { ControlDevice } from '@/features/controlling/types';

/**
 * 기기 한 줄 (이름 + 스위치)
 * 사용: <DeviceRow device={device} onChange={(on) => ...} />
 */
type Props = {
  device: ControlDevice;
  onChange: (on: boolean) => void;
};

export function DeviceRow({ device, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Text variant="bold24" style={styles.label}>
        {device.label}
      </Text>
      <OnOffSwitch
        label={device.label}
        value={device.on}
        onChange={onChange}
        onLabel={device.onLabel}
        offLabel={device.offLabel}
        disabled={device.disabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    flex: 1,
  },
});
