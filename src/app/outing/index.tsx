import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RequestDialog } from '@/components/request/RequestDialog';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { OUTING_DEVICES, isSafeState } from '@/features/outing/checks';
import { useLatestOuting } from '@/features/outing/hooks/useLatestOuting';
import { useStartOutingRequest } from '@/features/outing/hooks/useStartOutingRequest';
import { useDevices } from '@/hooks/useDevices';
import { goBackOrMain } from '@/lib/navigation';
import type { DeviceId } from '@/types/api';
import { formatTime } from '@/utils/time';

const ITEMS = ['가스 밸브', '조명', '전열기구', '도어락', 'TV', '에어컨', '공기청정기', '커튼', '로봇청소기'];

export default function OutingReady() {
  const { devices } = useDevices();
  const latest = useLatestOuting();
  const { start, starting, error, clearError } = useStartOutingRequest();

  // 점검 대상 기기가 모두 연결돼 있고 안전한 상태여야 '안전'
  const outingDevices = devices?.filter((d) => OUTING_DEVICES.includes(d.device_id as DeviceId));
  const allSafe =
    outingDevices?.length === OUTING_DEVICES.length &&
    outingDevices.every((d) => d.online && d.freshness === 'fresh' && isSafeState(d.device_id as DeviceId, d.state));

  const lastCheckedAt =
    latest.kind === 'loaded'
      ? formatTime(latest.result.finished_at)
      : latest.kind === 'empty'
        ? '기록 없음'
        : latest.kind === 'error'
          ? '불러오지 못함'
          : '확인 중';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={goBackOrMain}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
            >
              <Image
                source={require('@assets/images/icons/arrow-back.png')}
                style={styles.backIcon}
                contentFit="contain"
              />
            </Pressable>
            <Text variant="bold28">{'외출 전 30초만\n확인할게요'}</Text>
          </View>
          <Text variant="regular16" color={colors.white.darker}>
            {"앱을 조작하지 않아도 '나갈게' 라고 말하면 시작해요"}
          </Text>
        </View>

        <Card tone={allSafe ? 'success' : 'danger'}>
          <Text variant="regular16" color={colors.white.darker}>
            현재 안전 상태
          </Text>
          <View style={styles.statusRow}>
            <Text variant="bold32">{allSafe ? '안전' : '점검 필요'}</Text>
            <Image
              source={
                allSafe
                  ? require('@assets/images/icons/safe.png')
                  : require('@assets/images/icons/siren.png')
              }
              style={styles.statusIcon}
              contentFit="contain"
            />
          </View>
          <Text variant="regular15" color={colors.white.darkActive}>
            마지막 전체 점검 | {lastCheckedAt}
          </Text>
        </Card>

        <Card>
          <Text variant="semibold18">이번에 확인할 항목</Text>
          <Text variant="regular15" color={colors.white.darker}>
            {ITEMS.join(' · ')}
          </Text>
        </Card>

        <View style={styles.buttons}>
          <Button
            label="외출 안전 점검 시작"
            disabled={starting}
            onPress={() => start({ type: 'routine', name: 'leave_home' })}
          />
          <Button
            label={'"나갈게" 라고 말하기'}
            variant="secondary"
            onPress={() => {
              // TODO: 음성 인식 후 결과를 넘기기
              router.push('/outing/plan');
            }}
          />
        </View>

        <Text variant="regular15">인터넷이 끊겨도 음성 인식과 안전 점검이 계속됩니다.</Text>
      </ScrollView>
      <RequestDialog request={null} submitting={false} submitError={error} onClose={clearError} />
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
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backIcon: {
    width: 32,
    height: 32,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusIcon: {
    width: 40,
    height: 40,
  },
  buttons: {
    gap: 20,
  },
});
