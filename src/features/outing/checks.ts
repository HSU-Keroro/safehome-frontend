import type {
  DeviceId,
  DeviceInput,
  DeviceResult,
  DeviceState,
  Evidence,
  RequestStatus,
} from '@/types/api';
import { DEVICE_LABELS, describeState } from '@/utils/device';
import { isInProgress } from '@/utils/request';

/** 외출 점검 대상 (백엔드 외출 루틴과 같음) */
export const OUTING_DEVICES: DeviceId[] = ['gas', 'heater', 'light', 'door'];

// 외출할 때 안전한 상태
const GOALS: Record<DeviceId, string> = {
  gas: 'closed',
  heater: 'off',
  light: 'off',
  door: 'locked',
};

const EVIDENCE_LABELS: Record<Evidence, string> = {
  sensor: '센서',
  actuator_report: '장치 보고',
  simulated: '모의값',
  unknown: '근거 없음',
};

/** 외출해도 되는 상태인지 (가스 밸브 잠김 · 꺼짐 · 도어락 잠김). 모르면 false */
export function isSafeState(id: DeviceId, state: DeviceState | null) {
  return !!state && Object.values(state)[0] === GOALS[id];
}

/** '가스 밸브 잠김' 처럼 이름 + 상태 */
export const describeDevice = (result: DeviceResult) =>
  `${DEVICE_LABELS[result.device_id]} ${describeState(result.state)}`;

/** 기기 하나를 다시 안전한 상태로 만드는 요청 (도어락만 다시 시도 등) */
export function retryInput(id: DeviceId): DeviceInput {
  switch (id) {
    case 'gas':
      return { type: 'device', device_id: 'gas', action: 'close' };
    case 'heater':
      return { type: 'device', device_id: 'heater', action: 'turn_off' };
    case 'light':
      return { type: 'device', device_id: 'light', action: 'turn_off' };
    case 'door':
      return { type: 'device', device_id: 'door', action: 'lock' };
  }
}

export type CheckStatus = 'ok' | 'danger' | 'pending';

export type CheckItem = {
  id: string;
  title: string;
  label: string;
  source: string;
  status: CheckStatus;
};

/** 점검 중 화면의 한 줄. 아직 결과가 없는 기기는 '확인 중' */
export function toCheckItem(id: DeviceId, result: DeviceResult | undefined): CheckItem {
  const title = DEVICE_LABELS[id];
  if (!result) return { id, title, label: '확인 중', source: '응답 대기', status: 'pending' };

  const source = `${EVIDENCE_LABELS[result.evidence]} · ${describeState(result.state)}`;
  switch (result.status) {
    case 'failed':
      return { id, title, label: '실패', source: result.error?.message ?? source, status: 'danger' };
    case 'timeout':
      return { id, title, label: '응답 없음', source: '실행 여부 확인 안 됨', status: 'danger' };
    case 'not_executed':
      return { id, title, label: '실행 안 됨', source, status: 'pending' };
    default:
      return isSafeState(id, result.state)
        ? { id, title, label: '정상', source, status: 'ok' }
        : { id, title, label: '이상 발견', source, status: 'danger' };
  }
}

/** 완료된 작업 / 확인이 필요한 기기로 나누기 */
export function splitResults(results: DeviceResult[]) {
  const done = results.filter(
    (r) => r.status !== 'failed' && r.status !== 'timeout' && isSafeState(r.device_id, r.state),
  );
  const problems = results.filter((r) => !done.includes(r));
  return { done, problems };
}

/** 요청 상태 → 외출 점검 화면 */
export function outingScreenFor(status: RequestStatus) {
  if (isInProgress(status)) return '/outing/progress' as const;
  if (status === 'awaiting_confirmation') return '/outing/danger' as const;
  if (status === 'succeeded') return '/outing/done' as const;
  return '/outing/partial' as const;
}
