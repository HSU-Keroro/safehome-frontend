import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

// TODO: 실제 점검 결과로 교체
const RESULT = {
  finishedAt: '오늘 오전 9:42',
  duration: '18.6초',
  changed: ['가스 밸브 잠금', '거실·주방 조명 끄기'],
  checkedOnly: ['전열기구 전력 사용 없음'],
  manual: { item: '현관 도어락 잠김으로 표시', at: '오전 9:41' },
  summary: { failed: 0, skipped: 0, manual: 1 },
};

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
  const { summary } = RESULT;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="bold28">외출 점검을 마쳤어요</Text>

        <View style={styles.cards}>
          <Card tone="success">
            <Text variant="semibold18">결과 전체 확인 완료</Text>
            <Text variant="regular16" color={colors.white.darker}>
              {RESULT.finishedAt} · 총 {RESULT.duration}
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

          <Card tone="info">
            <Text variant="semibold18">사용자가 직접 확인</Text>
            <Text variant="regular16" color={colors.white.darker}>
              {`✓ ${RESULT.manual.item}\n   ${RESULT.manual.at} 사용자 확인`}
            </Text>
          </Card>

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

const styles = StyleSheet.create({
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
