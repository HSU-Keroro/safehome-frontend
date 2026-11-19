import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { MicButton } from '@/features/speaking/components/MicButton';
import { TranscriptBox } from '@/features/speaking/components/TranscriptBox';
import { useContrastStyles } from '@/hooks/useContrast';

type Props = {
  question?: string | null;
  listening: boolean;
  /** 녹음을 보내 알아듣는 중 */
  recognizing?: boolean;
  transcript: string | null;
  onPressBack: () => void;
  onPressMic: () => void;
  onPressExecute: () => void;
  onPressRetry: () => void;
  onPressCancel: () => void;
};

export function SpeakingScreen({
  question,
  listening,
  recognizing = false,
  transcript,
  onPressBack,
  onPressMic,
  onPressExecute,
  onPressRetry,
  onPressCancel,
}: Props) {
  const styles = useContrastStyles(baseStyles);
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Pressable
            onPress={onPressBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            style={({ pressed }) => pressed && styles.pressed}
          >
            <SymbolView
              name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
              size={32}
              tintColor={colors.black.normal}
            />
          </Pressable>
          <Text variant="bold28">음성으로 명령하기</Text>
        </View>

        <View style={styles.intro}>
          <View style={styles.offlineRow}>
            <View style={styles.dot} />
            <Text variant="regular16">인터넷 없이 기기 안에서 처리해요</Text>
          </View>
          <Text variant="bold24">편하게 말씀해 주세요</Text>
        </View>

        {question && <View style={styles.question}>
          <Text variant="bold20">이 질문에 답하고 있어요</Text>
          <Text variant="regular20">{question}</Text>
          <Text variant="regular16">“응” 또는 “아니”라고 말씀해 주세요</Text>
        </View>}

        <MicButton listening={listening} onPress={onPressMic} />

        <TranscriptBox transcript={transcript} listening={listening} recognizing={recognizing} />

        <View style={styles.actions}>
          <Button label="명령 실행" onPress={onPressExecute} disabled={!transcript || listening || recognizing} />
          <Button label="다시 말하기" variant="outline" onPress={onPressRetry} />
          <Button label="취소" variant="outline" onPress={onPressCancel} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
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
  question: { padding: 16, gap: 8, borderWidth: 1.5, borderRadius: 12, borderColor: colors.black.normal },
  intro: {
    gap: 8,
  },
  offlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.black.normal,
  },
  actions: {
    gap: 14,
  },
  pressed: {
    opacity: 0.6,
  },
});
