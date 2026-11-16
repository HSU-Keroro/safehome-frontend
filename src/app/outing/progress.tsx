import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, type CardTone } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { OUTING_DEVICES, toCheckItem, type CheckStatus } from '@/features/outing/checks';
import { useOutingRedirect } from '@/features/outing/hooks/useOutingRedirect';
import { useContrastStyles } from '@/hooks/useContrast';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import type { DeviceId } from '@/types/api';

const STATUS: Record<CheckStatus, { icon: string; tone: CardTone }> = {
  ok: { icon: '✓', tone: 'success' },
  danger: { icon: '!', tone: 'danger' },
  pending: { icon: '…', tone: 'muted' },
};

// 확인이 필요하면 이 시간 뒤에 위험 근거 화면으로 자동 이동
const DANGER_REDIRECT_MS = 3000;

export default function OutingProgress() {
  const styles = useContrastStyles(baseStyles);
  // devices: 기기 하나만 다시 시도할 때 그 기기만 보여준다
  const { id, devices } = useLocalSearchParams<{ id: string; devices?: string }>();
  const request = useTrackedRequest(id);
  useOutingRedirect(request, '/outing/progress', DANGER_REDIRECT_MS);

  const targets = devices ? (devices.split(',') as DeviceId[]) : OUTING_DEVICES;
  const results = targets.map((device) =>
    toCheckItem(device, request?.results.find((r) => r.device_id === device)),
  );
  const total = results.length;
  const done = results.filter((r) => r.status !== 'pending').length;
  const awaiting = request?.status === 'awaiting_confirmation';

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

          {results.map((r) => {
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

            // 위험 항목은 눌러서 근거 화면으로 이동 (승인을 기다릴 때)
            return r.status === 'danger' && awaiting ? (
              <Pressable
                key={r.id}
                onPress={() => router.replace({ pathname: '/outing/danger', params: { id } })}
              >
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
