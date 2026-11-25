import { router } from 'expo-router';
import { RequestDialog } from '@/components/request/RequestDialog';
import { useSubmitRequest } from '@/hooks/useSubmitRequest';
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
  const { submit, submitting, submitError, request, dismiss } = useSubmitRequest();
  const alert = alertsStore.useSelector((alerts) => alerts[0] ?? null);
  const server = connectionStore.useSelector((s) => s.server);
  const now = useNow(30_000);

  // 한 번도 보고된 적 없는 미구성 감지기만 제외한다. 실제 감지기의 경고는 유지한다.
  const statuses = devices?.filter((device) => device.device_id !== 'gas_sensor'
    || device.online || device.reported_at !== null || device.evidence !== 'unknown')
    .map(toDeviceStatus) ?? null;

  return (
    <>
    <MainScreen
      userName={USER_NAME}
      mode="home"
      alert={toSafetyAlert(server, alert, statuses, now)}
      devices={statuses ?? []}
      onPressSettings={() => router.push('/setting')}
      onPressOuting={() => router.push('/outing')}
      onPressSleep={() => submit({ type: 'routine', name: 'sleep' })}
      onPressStatus={() => submit({ type: 'status' })}
      onPressVoice={() => router.push('/speaking')}
      onPressDevices={() => router.push('/controlling')}
    />
    <RequestDialog request={request} submitting={submitting} submitError={submitError} onClose={dismiss} />
    </>
  );
}
