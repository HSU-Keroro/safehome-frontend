import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

// TODO: 실제 판단 근거로 교체
const REASONS = [
  '센서가 밸브 열림 상태를 보고함',
  '사용자가 외출 의도를 표현함',
  "'외출 중 가스 열림 금지' 규칙과 일치",
];

export default function OutingDanger() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text variant="bold16" color={colors.red.normal}>
            위험 항목 1개
          </Text>
          <Text variant="bold26">주방 가스가 열려있어요</Text>
        </View>

        <Card tone="danger" style={styles.dangerCard}>
          <Text variant="semibold18">주방 가스 벨브</Text>
          <Text variant="bold32">현재 상태 열림</Text>
          <Text variant="regular15" color={colors.white.darkActive}>
            마지막 변경 5분 전
          </Text>
        </Card>

        <View style={styles.section}>
          <Text variant="regular20" color={colors.white.darker}>
            왜 위험으로 판단했나요?
          </Text>
          <Card>
            {REASONS.map((reason, i) => (
              <Text key={reason} variant="regular16">
                {i + 1}  {reason}
              </Text>
            ))}
          </Card>
        </View>

        <Card tone="muted">
          <Text variant="semibold18">승인하면 실행할 작업</Text>
          <Text variant="regular16" color={colors.white.darker}>
            가스 잠그기 → 상태 재확인 → 점검 계속
          </Text>
        </Card>

        <View style={styles.buttons}>
          <Button
            label="가스 잠그고 계속"
            onPress={() => {
              // TODO: 가스 잠금 요청 후 결과에 따라 이동
              router.replace('/outing/partial');
            }}
          />
          <Button label="직접 확인할게요" variant="secondary" onPress={() => router.back()} />
        </View>

        <Text variant="regular15" color={colors.white.darker}>
          사용자 확인 전에는 가스가 제어되지 않습니다.
        </Text>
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
    gap: 20,
  },
  header: {
    gap: 12,
  },
  dangerCard: {
    borderColor: colors.red.dark,
    gap: 12,
  },
  section: {
    gap: 12,
  },
  buttons: {
    gap: 20,
    marginTop: 12,
  },
});
