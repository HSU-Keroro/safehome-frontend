import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import type { VoiceSpeed } from '@/features/setting/types';
import { useContrastStyles } from '@/hooks/useContrast';

/**
 * 음성 속도 3단계 슬라이더 (천천히 / 보통 / 빠르게)
 * 바를 누르거나 끌면 가장 가까운 단계로 맞춰진다
 * 사용: <VoiceSpeedSlider value={voiceSpeed} onChange={setVoiceSpeed} />
 */
const SPEEDS: VoiceSpeed[] = ['slow', 'normal', 'fast'];
const LABELS = ['천천히', '보통', '빠르게'];

const TRACK_HEIGHT = 10;
const THUMB_SIZE = 20;

type Props = {
  value: VoiceSpeed;
  onChange: (value: VoiceSpeed) => void;
};

export function VoiceSpeedSlider({ value, onChange }: Props) {
  const styles = useContrastStyles(baseStyles);
  const [width, setWidth] = useState(0);
  const index = SPEEDS.indexOf(value);
  const ratio = index / (SPEEDS.length - 1);

  const select = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), SPEEDS.length - 1);
    if (clamped !== index) onChange(SPEEDS[clamped]);
  };

  // 누른 위치(x)를 가장 가까운 단계로 변환
  const handleTouch = (e: GestureResponderEvent) => {
    if (!width) return;
    const x = Math.min(Math.max(e.nativeEvent.locationX, 0), width);
    select(Math.round((x / width) * (SPEEDS.length - 1)));
  };

  return (
    <View style={styles.container}>
      <Text variant="medium20" color={colors.white.darker}>
        음성 속도 조절
      </Text>

      <View
        style={styles.touchArea}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={handleTouch}
        onResponderMove={handleTouch}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="음성 속도"
        accessibilityValue={{ text: LABELS[index] }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          select(e.nativeEvent.actionName === 'increment' ? index + 1 : index - 1)
        }
      >
        <View style={styles.track} pointerEvents="none">
          <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
        </View>
        <View
          pointerEvents="none"
          style={[styles.thumb, { left: ratio * (width - THUMB_SIZE) }]}
        />
      </View>

      <View style={styles.labels}>
        {LABELS.map((label) => (
          <Text key={label} variant="regular15" color={colors.white.darker}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    gap: 8,
    marginTop: 8,
  },
  touchArea: {
    height: 32, // 손가락으로 누르기 쉽게 바보다 넓게
    justifyContent: 'center',
  },
  track: {
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    overflow: 'hidden',
    backgroundColor: colors.black.light,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.black.normal,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.black.normal,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});