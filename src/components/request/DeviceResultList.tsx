import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import type { DeviceResult } from '@/types/api';
import { DEVICE_LABELS, describeResult } from '@/utils/device';

/**
 * 기기별 결과 목록. 실행 여부를 모르는 timeout 은 실패와 구분해 보여준다
 * 사용: <DeviceResultList results={request.results} />
 */
type Props = {
  results: DeviceResult[];
};

export function DeviceResultList({ results }: Props) {
  return (
    <View style={styles.list}>
      {results.map((result, i) => (
        <View key={`${result.device_id}-${i}`} style={styles.row}>
          <Text variant="semibold16" style={styles.label}>
            {DEVICE_LABELS[result.device_id]}
          </Text>
          <Text
            variant="regular16"
            color={result.status === 'failed' ? colors.red.normal : colors.black.normal}
            style={styles.value}
          >
            {describeResult(result)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    width: 80,
  },
  value: {
    flex: 1,
  },
});
