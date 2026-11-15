import { createStore } from '@/lib/createStore';
import type { AlertRaisedData } from '@/types/api';

/** WS alert.raised 로 받은 경고. 승인 질문과는 연결하지 않는다 */
export type Alert = AlertRaisedData & { occurred_at: string };

const MAX_ALERTS = 20;

/** 최신 경고가 맨 앞 */
export const alertsStore = createStore<Alert[]>([]);

export function addAlert(alert: Alert) {
  alertsStore.set((prev) =>
    [alert, ...prev.filter((a) => a.alert_id !== alert.alert_id)].slice(0, MAX_ALERTS),
  );
}
