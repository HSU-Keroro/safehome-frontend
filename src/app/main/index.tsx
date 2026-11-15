import { router } from 'expo-router';
import { MainScreen } from '@/features/main/MainScreen';
import { toDeviceStatus, toSafetyAlert } from '@/features/main/status';
import { useDevices } from '@/hooks/useDevices';
import { useNow } from '@/hooks/useNow';
import { alertsStore } from '@/stores/alerts';
import { connectionStore } from '@/stores/connection';

// TODO: 사용자 정보 API 가 생기면 교체
const USER_NAME = '정순옥';

export default function Main() {
  const { devices } = useDevices();
  const alert = alertsStore.useSelector((alerts) => alerts[0] ?? null);
  const server = connectionStore.useSelector((s) => s.server);
  const now = useNow(30_000);

  const statuses = devices?.map(toDeviceStatus) ?? null;

  return (
    <MainScreen
      userName={USER_NAME}
      mode="home"
      alert={toSafetyAlert(server, alert, statuses, now)}
      devices={statuses ?? []}
      onPressSettings={() => router.push('/setting')}
      onPressOuting={() => router.push('/outing')}
      onPressVoice={() => router.push('/speaking')}
      onPressDevices={() => router.push('/controlling')}
    />
  );
}
