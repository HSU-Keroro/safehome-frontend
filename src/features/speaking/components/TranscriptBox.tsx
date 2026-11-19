import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { useContrastStyles } from '@/hooks/useContrast';

/**
 * 인식한 말 박스
 * 사용: <TranscriptBox transcript="외출할게" listening={false} />
 */
type Props = {
  transcript: string | null;
  listening: boolean;
  recognizing?: boolean;
};

export function TranscriptBox({ transcript, listening, recognizing = false }: Props) {
  const styles = useContrastStyles(baseStyles);
  const placeholder = listening
    ? '듣고 있어요… 다 말하면 마이크를 다시 눌러 주세요'
    : recognizing
      ? '알아듣는 중이에요…'
      : '마이크를 눌러 말씀해 주세요';

  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Text variant="regular16" color={colors.white.darker}>
        인식한 말
      </Text>
      {transcript ? (
        <Text variant="bold26">“{transcript}”</Text>
      ) : (
        <Text variant="medium22" color={colors.white.darker}>
          {placeholder}
        </Text>
      )}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  box: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 8,
    borderColor: colors.white.darker,
    backgroundColor: colors.white.normal,
  },
});
