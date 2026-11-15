import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { describeDevice, isSafeState } from '@/features/outing/checks';
import { useLatestOuting } from '@/features/outing/hooks/useLatestOuting';
import { useNow } from '@/hooks/useNow';
import { requestsStore } from '@/stores/requests';
import type { DeviceId, DeviceResult } from '@/types/api';
import { DEVICE_LABELS } from '@/utils/device';
import { formatDateTime, formatTime } from '@/utils/time';
import { useContrastStyles } from '@/hooks/useContrast';

const isChanged = (r: DeviceResult) => r.status === 'applied';
const isCheckedOnly = (r: DeviceResult) =>
  (r.status === 'observed' || r.status === 'already_satisfied') && isSafeState(r.device_id, r.state);

function CheckList({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item) => (
        <Text key={item} variant="regular16" color={colors.white.darker}>
          ✓ {item}
        </Text>
      ))}
    </>
  );
}

export default function OutingDone() {
  const styles = useContrastStyles(baseStyles);
  // manual: '직접 확인 후 완료 표시' 로 넘어온 기기
  const { manual } = useLocalSearchParams<{ manual?: DeviceId }>();
  const latest = useLatestOuting();
  const now = useNow(30_000);
  const [manualAt] = useState(() => formatTime(new Date().toISOString()));

  // 결과는 GET /api/v1/routines/latest (가장 최근 외출 점검)
  const result = latest.kind === 'loaded' ? latest.result : null;
  const results = result?.results ?? [];
  const startedAt = requestsStore.useSelector((all) =>
    result ? (all[result.request_id]?.started_at ?? null) : null,
  );
  const duration =
    result && startedAt
      ? `${((Date.parse(result.finished_at) - startedAt) / 1000).toFixed(1)}초`
      : null;

  const RESULT = {
    finishedAt: result
      ? formatDateTime(result.finished_at, now)
      : latest.kind === 'empty'
        ? '점검 기록 없음'
        : '불러오는 중',
    changed: results.filter(isChanged).map(describeDevice),
    checkedOnly: results.filter(isCheckedOnly).map(describeDevice),
    manual: manual ? { item: `${DEVICE_LABELS[manual]} 완료로 표시`, at: manualAt } : null,
    summary: {
      failed: results.filter((r) => r.status === 'failed' || r.status === 'timeout').length,
      skipped: results.filter((r) => r.status === 'not_executed').length,
      manual: manual ? 1 : 0,
    },
  };
  const { summary } = RESULT;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="bold28">외출 점검을 마쳤어요</Text>

        <View style={styles.cards}>
          <Card tone="success">
            <Text variant="semibold18">결과 전체 확인 완료</Text>
            <Text variant="regular16" color={colors.white.darker}>
              {RESULT.finishedAt}
              {duration ? ` · 총 ${duration}` : ''}
            </Text>
            <Text variant="regular16">Orange Pi 로컬 처리 · 외부 전송 없음</Text>
          </Card>

          <Card>
            <Text variant="semibold18">변경한 항목</Text>
            <CheckList items={RESULT.changed} />
          </Card>

          <Card>
            <Text variant="semibold18">상태만 확인한 항목</Text>
            <CheckList items={RESULT.checkedOnly} />
          </Card>

          {RESULT.manual && (
            <Card tone="info">
              <Text variant="semibold18">사용자가 직접 확인</Text>
              <Text variant="regular16" color={colors.white.darker}>
                {`✓ ${RESULT.manual.item}\n   ${RESULT.manual.at} 사용자 확인`}
              </Text>
            </Card>
          )}

          <Card tone="muted" style={styles.summary}>
            <Text variant="semibold16" color={colors.white.darker}>
              실패 {summary.failed} · 건너뜀 {summary.skipped} · 수동 확인 {summary.manual}
            </Text>
          </Card>
        </View>

        <View style={styles.buttons}>
          <Button
            label="결과 음성으로 듣기"
            variant="outline"
            onPress={() => {
              // TODO: TTS로 결과 읽기
            }}
          />
          <Button label="완료" onPress={() => router.dismissAll()} />
        </View>
      </ScrollView>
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
  cards: {
    gap: 16,
  },
  summary: {
    borderColor: colors.white.darker,
  },
  buttons: {
    gap: 12,
  },
});
