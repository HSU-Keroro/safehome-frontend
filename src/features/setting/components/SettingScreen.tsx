import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnOffSwitch } from '@/components/ui/OnOffSwitch';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { SettingRow } from '@/features/setting/components/SettingRow';
import { SettingSection } from '@/features/setting/components/SettingSection';
import { VoiceSpeedSlider } from '@/features/setting/components/VoiceSpeedSlider';
import type {
  AccessibilitySettings,
  Guardian,
  RoutineSummary,
  UserProfile,
  VoiceSpeed,
} from '@/features/setting/types';
import { useContrastStyles } from '@/hooks/useContrast';

const ACCESSIBILITY_ITEMS: { key: keyof AccessibilitySettings; label: string }[] = [
  { key: 'largeText', label: '큰 글자' },
  { key: 'highContrast', label: '고대비 화면' },
  { key: 'voiceGuide', label: '음성 안내' },
];

type Props = {
  settingsMessage?: string;
  onRetrySettings: () => void;
  routines: RoutineSummary[];
  accessibility: AccessibilitySettings;
  voiceSpeed: VoiceSpeed;
  voiceRecordLabel: string;
  profile: UserProfile;
  guardian: Guardian;
  onPressBack: () => void;
  onPressRoutine: (id: string) => void;
  onChangeAccessibility: (key: keyof AccessibilitySettings, value: boolean) => void;
  onChangeVoiceSpeed: (value: VoiceSpeed) => void;
  onPressVoiceRecord: () => void;
};

export function SettingScreen({
  settingsMessage,
  onRetrySettings,
  routines,
  accessibility,
  voiceSpeed,
  voiceRecordLabel,
  profile,
  guardian,
  onPressBack,
  onPressRoutine,
  onChangeAccessibility,
  onChangeVoiceSpeed,
  onPressVoiceRecord,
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
          <Text variant="bold28">설정</Text>
        </View>

        {settingsMessage && (
          <Pressable onPress={onRetrySettings} accessibilityRole="button">
            <Text variant="regular16" accessibilityRole="alert">{settingsMessage} · 다시 확인</Text>
          </Pressable>
        )}
        <SettingSection title="안전 루틴">
          {routines.map((routine) => (
            <SettingRow
              key={routine.id}
              label={routine.label}
              value={routine.devices.join('·')}
              onPress={() => onPressRoutine(routine.id)}
            />
          ))}
        </SettingSection>

        <SettingSection title="접근성">
          {ACCESSIBILITY_ITEMS.map(({ key, label }) => (
            <SettingRow key={key} label={label}>
              <OnOffSwitch
                label={label}
                value={accessibility[key]}
                onChange={(value) => onChangeAccessibility(key, value)}
              />
            </SettingRow>
          ))}
          <Text variant="regular16" color={colors.white.darker}>
            앱 요청은 휴대폰에서, 외부 마이크 요청은 연결된 스피커에서 안내해요.
          </Text>
          <VoiceSpeedSlider value={voiceSpeed} onChange={onChangeVoiceSpeed} />
        </SettingSection>

        <SettingSection title="데이터 관리">
          <SettingRow label="음성 기록" value={voiceRecordLabel} onPress={onPressVoiceRecord} />
        </SettingSection>

        <SettingSection title="개인 정보">
          <SettingRow label="이름" value={profile.name} />
          <SettingRow label="주소" value={`${profile.address} (${profile.postcode})`} />
          <SettingRow label="나이" value={`${profile.birthYear}년생`} />
          <SettingRow label="신장" value={`${profile.height}cm`} />
          <SettingRow label="체중" value={`${profile.weight}kg`} />
          <SettingRow label="질병 이력" value={profile.medicalHistory || '해당사항 없음'} />
        </SettingSection>

        <SettingSection title="보호자 연락처">
          <SettingRow label={guardian.name} value={guardian.phone} valueColor={colors.white.darker} />
          <Text variant="regular15" color={colors.white.darker}>
            *비상 상황 시 보호자에게 자동으로 연락이 갑니다.
          </Text>
        </SettingSection>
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
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  pressed: {
    opacity: 0.6,
  },
});
