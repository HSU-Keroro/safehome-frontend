import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RequestDialog } from '@/components/request/RequestDialog';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useStartOutingRequest } from '@/features/outing/hooks/useStartOutingRequest';
import { useContrastStyles } from '@/hooks/useContrast';

// TODO: 음성 인식 결과 / AI가 만든 계획으로 교체
const SPOKEN = '나갈게';
const STEPS = [
  { title: '집 안 기기 9개 상태 확인', desc: '9종 상태 확인 · 커튼은 유지 · 나머지 필요한 조치는 승인 후 실행' },
  { title: '이상 항목만 근거와 함께 질문', desc: '위험한 작업은 확인 전 실행하지 않음' },
  { title: '승인된 작업 실행 후 결과 기록', desc: '완료·실패·건너뜀을 구분해 저장' },
];

export default function OutingPlan() {
  const styles = useContrastStyles(baseStyles);
  const { start, starting, error, clearError } = useStartOutingRequest();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Image
              source={require('@assets/images/icons/arrow-back.png')}
              style={styles.backIcon}
              contentFit="contain"
            />
          </Pressable>
          <Text variant="bold28">실행 계획 확인</Text>
        </View>

        <Card tone="muted" style={styles.spokenCard}>
          <Text variant="regular15" color={colors.white.darker}>
            사용자가 말한 내용
          </Text>
          <Text variant="bold28">“{SPOKEN}”</Text>
        </Card>

        <View style={styles.section}>
          <Text variant="semibold18">다음 작업으로 이해했어요</Text>
          <Card style={styles.stepsCard}>
            {STEPS.map((step, i) => (
              <View key={step.title} style={styles.step}>
                <Text variant="semibold18">
                  {i + 1}  {step.title}
                </Text>
                <Text variant="regular15" color={colors.white.darker}>
                  {step.desc}
                </Text>
              </View>
            ))}
          </Card>
        </View>

        <Card tone="info" style={styles.ruleCard}>
          <Text variant="medium18" color={colors.blue.darker} style={styles.center}>
            <Text variant="semibold18" color={colors.blue.darker}>
              안전 규칙
            </Text>
            {'  위험도가 높은 기기는\n항상 사용자 확인을 먼저 받아요.'}
          </Text>
        </Card>

        <View style={styles.buttons}>
          <Button
            label="이 계획으로 점검 시작"
            disabled={starting}
            onPress={() => start({ type: 'routine', name: 'leave_home' }, 'replace')}
          />
          <Button
            label="명령 다시 말하기"
            variant="secondary"
            onPress={() => {
              // TODO: 음성 인식 다시 시작
              router.back();
            }}
          />
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backIcon: {
    width: 32,
    height: 32,
  },
  spokenCard: {
    borderColor: colors.black.lightHover,
    gap: 10,
  },
  section: {
    gap: 12,
  },
  stepsCard: {
    borderColor: colors.white.darkActive,
    gap: 12,
  },
  step: {
    gap: 4,
  },
  ruleCard: {
    borderColor: colors.blue.normal,
  },
  center: {
    textAlign: 'center',
  },
  buttons: {
    gap: 20,
  },
});
