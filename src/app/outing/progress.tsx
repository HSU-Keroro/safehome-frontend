import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, type CardTone } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

type CheckStatus = 'ok' | 'danger' | 'pending';

type CheckResult = {
  id: string;
  title: string;
  label: string;
  source: string;
  status: CheckStatus;
};

const STATUS: Record<CheckStatus, { icon: string; tone: CardTone }> = {
  ok: { icon: '✓', tone: 'success' },
  danger: { icon: '!', tone: 'danger' },
  pending: { icon: '…', tone: 'muted' },
};

// TODO: 실제 센서 응답으로 교체
const RESULTS: CheckResult[] = [
  { id: 'light', title: '거실·주방 조명', label: '정상', source: '스마트 스위치 2개 · 모두 꺼짐 · 0.4초 전', status: 'ok' },
  { id: 'gas', title: '주방 가스', label: '이상 발견', source: '가스 밸브 센서 · 열림 · 0.2초 전', status: 'danger' },
  { id: 'heater', title: '전열기구', label: '정상', source: '스마트 플러그 · 전력 사용 없음 · 0.5초 전', status: 'ok' },
  { id: 'door', title: '현관 도어락', label: '확인 중', source: '도어락 로컬 API 응답 대기 · 2.1초 경과', status: 'pending' },
];

// 위험 항목이 있으면 이 시간 뒤에 위험 근거 화면으로 자동 이동
const DANGER_REDIRECT_MS = 3000;

export default function OutingProgress() {
  const total = RESULTS.length;
  const done = RESULTS.filter((r) => r.status !== 'pending').length;
  const hasDanger = RESULTS.some((r) => r.status === 'danger');

  useEffect(() => {
    if (!hasDanger) return;
    const timer = setTimeout(() => router.push('/outing/danger'), DANGER_REDIRECT_MS);
    return () => clearTimeout(timer);
  }, [hasDanger]);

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
          <Text variant="bold28">외출 안전 점검 중</Text>
        </View>

        <View style={styles.progressWrap}>
          <Text variant="regular16" color={colors.white.darker}>
            {done}/{total} 확인 완료
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(done / total) * 100}%` }]} />
          </View>
        </View>

        <View style={styles.list}>
          <Text variant="semibold18">확인 결과와 데이터 출처</Text>

          {RESULTS.map((r) => {
            const s = STATUS[r.status];
            const card = (
              <Card tone={s.tone}>
                <Text variant="bold20">
                  {s.icon}  {r.title}  {r.label}
                </Text>
                <Text variant="regular15" color={colors.white.darker}>
                  {r.source}
                </Text>
              </Card>
            );

            // 위험 항목은 눌러서 근거 화면으로 이동
            return r.status === 'danger' ? (
              <Pressable key={r.id} onPress={() => router.push('/outing/danger')}>
                {card}
              </Pressable>
            ) : (
              <View key={r.id}>{card}</View>
            );
          })}
        </View>

        <Card>
          <Text variant="regular15" color={colors.white.darker}>
            값을 추측하지 않고 센서 응답을 직접 확인합니다.
          </Text>
        </Card>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backIcon: {
    width: 32,
    height: 32,
  },
  progressWrap: {
    gap: 10,
  },
  progressTrack: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: colors.black.light,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: colors.white.darker,
  },
  list: {
    gap: 10,
  },
});
