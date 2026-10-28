import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

// TODO: 실제 점검 결과로 교체
const COMPLETED = ['가스 잠김 재확인', '조명 2개 꺼짐', '전열기구 꺼짐'];

export default function OutingPartial() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text variant="bold28">점검을 거의 마쳤어요</Text>
          <Text variant="regular16" color={colors.white.darker}>
            {COMPLETED.length}개 완료 | 1개 확인 필요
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
          <Text variant="semibold18">현관 도어락 응답 없음</Text>
          <Text variant="regular16" color={colors.white.darker}>
            {'문이 잠겼는지 확인할 수 없습니다.\n잠겼다고 추측하지 않을게요.'}
          </Text>
        </Card>

        <View style={styles.actions}>
          <Text variant="semibold22">어떻게 할까요?</Text>
          <Button
            label="도어락만 다시 시도"
            onPress={() => {
              // TODO: 도어락 재요청
            }}
          />
          <Button
            label="직접 확인 후 완료 표시"
            variant="outline"
            onPress={() => router.replace('/outing/done')}
          />
          <Button
            label="미완료 상태로 종료"
            variant="outline"
            onPress={() => router.dismissAll()}
          />
        </View>

        <Card tone="muted" style={styles.note}>
          <Text variant="semibold16" color={colors.white.darker}>
            {'완료된 가스·조명 작업은 되돌리지 않고,\n확인되지 않은 도어락만 따로 처리합니다.'}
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
    gap: 12,
  },
  actions: {
    gap: 16,
  },
  note: {
    borderColor: colors.white.darker,
  },
});
