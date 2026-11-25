import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { OnOffSwitch } from '@/components/ui/OnOffSwitch';
import { SettingRow } from './SettingRow';
import { SettingSection } from './SettingSection';
import { useContrastStyles } from '@/hooks/useContrast';
import { colors } from '@/constants/Colors';
import { ROUTINE_DEVICES, type RoutineName } from '@/stores/homeSettings';

type Props = {
  name: RoutineName; actions: Record<string, string>; busy: boolean; error: string | null;
  onBack: () => void; onSave: (actions: Record<string, string>) => Promise<void>;
};
export function RoutineEditor({ name, actions, busy, error, onBack, onSave }: Props) {
  const styles = useContrastStyles(baseStyles);
  const [draft, setDraft] = useState({ ...actions });
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={onBack} disabled={busy} accessibilityRole="button">
          <Text variant="medium20">‹ 설정으로</Text>
        </Pressable>
        <Text variant="bold28">{name === 'sleep' ? '취침 루틴' : '외출 루틴'}</Text>
        <Text variant="regular16">켜진 항목은 아래 동작을 하고, 꺼진 항목은 현재 상태를 유지해요. 실행 전에는 확인을 받아요.</Text>
        <SettingSection title="안전 점검">
          <Text variant="regular16">가스 밸브·전열기구·도어락은 항상 점검해요.</Text>
          {ROUTINE_DEVICES.filter((d) => d.required).map((d) => (
            <SettingRow key={d.id} label={d.label} value={`${d.goal} · 항상 포함`} />
          ))}
        </SettingSection>
        <SettingSection title="함께 정리할 기기">
          {ROUTINE_DEVICES.filter((d) => !d.required).map((d) => (
            <View key={d.id} style={styles.item}>
              <SettingRow label={d.label}>
                <OnOffSwitch label={`${d.label} ${d.goal}`} value={!!draft[d.id]}
                  onChange={(enabled) => {
                    if (busy) return;
                    setDraft((prev) => {
                      const next = { ...prev };
                      if (enabled) next[d.id] = d.action;
                      else delete next[d.id];
                      return next;
                    });
                  }} />
              </SettingRow>
              <Text variant="regular16">{draft[d.id] ? d.goal : '현재 상태 유지'}</Text>
            </View>
          ))}
        </SettingSection>
        {error && <Text accessibilityRole="alert" variant="regular16">{error}</Text>}
        <Pressable style={styles.save} disabled={busy} accessibilityRole="button"
          onPress={() => { void onSave(draft); }}>
          <Text variant="bold24">{busy ? '저장 중…' : '저장'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white.normal },
  content: { padding: 24, gap: 20 },
  item: { gap: 4 },
  save: { padding: 18, alignItems: 'center', borderWidth: 2, borderRadius: 8, borderColor: colors.black.normal },
});
