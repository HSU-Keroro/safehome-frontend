import { useEffect, useState } from 'react';
import { SettingScreen } from '@/features/setting/components/SettingScreen';
import { RoutineEditor } from '@/features/setting/components/RoutineEditor';
import { homeSettingsStore, loadHomeSettings, saveHomeSettings, type RoutineName } from '@/stores/homeSettings';
import type { Guardian, RoutineSummary, UserProfile } from '@/features/setting/types';
import { goBackOrMain } from '@/lib/navigation';
import { loadSettings, settingsStore, updateSettings } from '@/stores/settings';

// TODO: 사용자 정보 · 설정 API 로 교체
const PROFILE: UserProfile = {
  name: '정순옥',
  address: '사랑시 고백구 행복동 222길',
  postcode: '12345',
  birthYear: 1234,
  height: 123,
  weight: 123,
  medicalHistory: '',
};
const GUARDIAN: Guardian = {
  name: '구루미',
  phone: '010-1234-5678',
};

export default function Setting() {
  // 접근성 · 음성 속도는 기기에 저장돼서 화면을 나갔다 오거나 앱을 다시 켜도 유지된다
  const home = homeSettingsStore.useSelector((s) => s);
  const [editing, setEditing] = useState<RoutineName | null>(null);
  const settings = settingsStore.useSelector((s) => s);
  const { voiceSpeed, ...accessibility } = settings;

  useEffect(() => {
    void loadSettings().then(loadHomeSettings);
  }, []);

  const routines: RoutineSummary[] = (['leave_home', 'sleep'] as const).map((name) => ({
    id: name,
    label: name === 'sleep' ? '취침 루틴' : '외출 루틴',
    devices: home.value ? [`${Object.keys(home.value.routines[name]).length}개 기기`] : ['불러오는 중'],
  }));
  if (editing && home.value) return (
    <RoutineEditor key={editing} name={editing} actions={home.value.routines[editing]}
      busy={home.busy} error={home.error} onBack={() => setEditing(null)}
      onSave={async (actions) => {
        if (!home.value) return;
        if (await saveHomeSettings({ ...home.value, routines: { ...home.value.routines, [editing]: actions } })) {
          setEditing(null);
        }
      }} />
  );
  return (
    <SettingScreen
      routines={routines}
      settingsMessage={home.error ?? (home.busy ? '설정을 불러오거나 저장하는 중…' : undefined)}
      onRetrySettings={() => { void loadHomeSettings(); }}
      accessibility={accessibility}
      voiceSpeed={voiceSpeed}
      voiceRecordLabel="저장 안 함"
      profile={PROFILE}
      guardian={GUARDIAN}
      onPressBack={goBackOrMain}
      onPressRoutine={(id) => {
        if (home.value && !home.busy) setEditing(id as RoutineName);
      }}
      onChangeAccessibility={(key, value) => {
        if (key === 'voiceGuide') {
          if (home.value && !home.busy) void saveHomeSettings({ ...home.value, voiceGuide: value });
        } else updateSettings({ [key]: value });
      }}
      onChangeVoiceSpeed={(value) => {
        if (home.value && !home.busy) void saveHomeSettings({ ...home.value, voiceSpeed: value });
      }}
      onPressVoiceRecord={() => {
        // TODO: 음성 기록 보관 설정 화면 연결
      }}
    />
  );
}