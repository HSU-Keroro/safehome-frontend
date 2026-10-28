import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

// TODO: 실제 데이터로 교체
const LAST_CHECKED_AT = '오후 6:54';
const ITEMS = ['가스', '켜진 조명', '전열기구', '현관 도어락'];

export default function OutingReady() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text variant="bold28">{'외출 전 30초만\n확인할게요'}</Text>
          <Text variant="regular16" color={colors.white.darker}>
            앱을 조작하지 않아도 '나갈게' 라고 말하면 시작해요
          </Text>
        </View>

        <Card tone="danger">
          <Text variant="regular16" color={colors.white.darker}>
            현재 안전 상태
          </Text>
          <View style={styles.statusRow}>
            <Text variant="bold32">점검 필요</Text>
            <Image
              source={require('@assets/images/icons/siren.png')}
              style={styles.statusIcon}
              contentFit="contain"
            />
          </View>
          <Text variant="regular15" color={colors.white.darkActive}>
            마지막 전체 점검 | {LAST_CHECKED_AT}
          </Text>
        </Card>

        <Card>
          <Text variant="semibold18">이번에 확인할 항목</Text>
          <Text variant="regular15" color={colors.white.darker}>
            {ITEMS.join(' · ')}
          </Text>
        </Card>

        <View style={styles.buttons}>
          <Button label="외출 안전 점검 시작" onPress={() => router.push('/outing/progress')} />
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
