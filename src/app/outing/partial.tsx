import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RequestDialog } from '@/components/request/RequestDialog';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { describeDevice, retryInput, splitResults } from '@/features/outing/checks';
import { useStartOutingRequest } from '@/features/outing/hooks/useStartOutingRequest';
import { useContrastStyles } from '@/hooks/useContrast';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import type { DeviceResult, RequestStatus } from '@/types/api';
import { DEVICE_LABELS } from '@/utils/device';
import { requestDisplayMessage } from '@/utils/requestPresentation';

// 끝난 상태별 제목 (일부 성공은 원래 문구)
const TITLES: Partial<Record<RequestStatus, string>> = {
  partial_success: '점검을 거의 마쳤어요',
  failed: '점검을 마치지 못했어요',
  cancelled: '점검을 멈췄어요',
  expired: '확인 시간이 지났어요',
  rejected: '점검을 실행하지 않았어요',
};

/** 확인이 필요한 기기 설명. timeout 은 실행 여부를 추측하지 않는다 */
function problemTitle(r: DeviceResult) {
  const label = DEVICE_LABELS[r.device_id];
  if (r.status === 'timeout') return `${label} 응답 없음`;
  if (r.status === 'failed') return `${label} 제어 실패`;
  if (r.status === 'not_executed') return `${label} 실행 안 됨`;
  return describeDevice(r);
}

function problemDetail(r: DeviceResult) {
  if (r.status === 'timeout') return '실행 여부 확인 안 됨';
  return r.error?.message ?? '아직 안전한 상태가 아니에요.';
}

export default function OutingPartial() {
  const styles = useContrastStyles(baseStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useTrackedRequest(id);
  const { start, starting, error, clearError } = useStartOutingRequest();

  const { done, problems } = splitResults(request?.results ?? []);
  const COMPLETED = done.map(describeDevice);
  const problem = problems[0];
  const problemLabel = problem ? DEVICE_LABELS[problem.device_id] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text variant="bold28">{(request && TITLES[request.status]) ?? '점검을 거의 마쳤어요'}</Text>
          <Text variant="regular16" color={colors.white.darker}>
            {COMPLETED.length}개 완료 | {problems.length}개 확인 필요
          </Text>
        </View>

        <Card tone="success">
          <Text variant="semibold18">완료된 작업은 유지돼요</Text>
          {COMPLETED.map((item) => (
            <Text key={item} variant="regular16" color={colors.white.darker}>
              ✓ {item}
            </Text>
          ))}
        </Card>

        <Card tone="warning">
          <Text variant="semibold18">
            {problem ? problemTitle(problem) : (request ? requestDisplayMessage(request) : '확인 중')}
          </Text>
          <Text variant="regular16" color={colors.white.darker}>
            {problem ? problemDetail(problem) : (request?.error?.message ?? '')}
          </Text>
        </Card>

        <View style={styles.actions}>
          <Text variant="semibold22">어떻게 할까요?</Text>
          <Button
            label={problemLabel ? `${problemLabel}만 다시 시도` : '다시 점검하기'}
            disabled={starting}
            onPress={() =>
              start(
                problem ? retryInput(problem.device_id) : { type: 'routine', name: 'leave_home' },
                'replace',
              )
            }
          />
          <Button
            label="직접 확인 후 완료 표시"
            variant="outline"
            onPress={() =>
              router.replace({
                pathname: '/outing/done',
                params: { id, manual: problem?.device_id },
              })
            }
          />
          <Button
            label="미완료 상태로 종료"
            variant="outline"
            onPress={() => router.dismissAll()}
          />
        </View>

        <Card tone="muted" style={styles.note}>
          <Text variant="semibold16" color={colors.white.darker}>
            {problemLabel
              ? `${problemLabel}만 다시 확인해요. 완료된 작업은 유지돼요.`
              : '완료된 작업은 유지돼요.'}
          </Text>
        </Card>
      </ScrollView>
      <RequestDialog request={null} submitting={false} submitError={error} onClose={clearError} />
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    padding: 24,
    gap: 24,
  },
  header: {
    gap: 12,
  },
  actions: {
    gap: 16,
  },
  note: {
    borderColor: colors.white.darker,
  },
});
