import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import type { DeviceInput } from '@/types/api';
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
  onAction: (input: DeviceInput) => void;
};

export function DeviceRow({ device, onChange, onAction }: Props) {
  if (device.actions) return (
    <View style={{ gap: 12 }}>
      <Text variant="bold24">{device.label} · {device.stateLabel}</Text>
      {device.actions.map(({ label, input }) => (
        <Button key={label} label={label} variant="outline" disabled={device.disabled} onPress={() => onAction(input)} />
      ))}
    </View>
  );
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
