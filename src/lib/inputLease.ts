import { request } from '@/lib/http';
import { AppState } from 'react-native';

type State = { owner: string | null; active: boolean; acknowledged: boolean; board_present: boolean };
const PATH = '/api/v1/audio/input-lease';
type Lease = {
  owner: string;
  holders: Map<symbol, (() => void) | undefined>;
  ready: Promise<void>;
  renewal: Promise<unknown>;
  heartbeat?: ReturnType<typeof setInterval>;
  watchdog?: ReturnType<typeof setTimeout>;
  appState?: { remove(): void };
};
let current: Lease | null = null;
let releasing: Promise<unknown> = Promise.resolve();

function close(lease: Lease) {
  if (current !== lease) return;
  current = null;
  clearInterval(lease.heartbeat);
  clearTimeout(lease.watchdog);
  lease.appState?.remove();
  // Serialize the final release after any in-flight renewal.
  releasing = lease.renewal.catch(() => {}).then(() =>
    request(PATH + '/release', { method: 'POST', body: { owner: lease.owner } }),
  ).catch(() => {}); // The server expires disconnected leases in ten seconds.
}

function lost(lease: Lease) {
  if (current !== lease) return;
  for (const callback of lease.holders.values()) callback?.();
  lease.holders.clear();
  close(lease);
}

function armWatchdog(lease: Lease) {
  clearTimeout(lease.watchdog);
  // Stop phone audio before the server lease can expire and Pi resumes.
  lease.watchdog = setTimeout(() => lost(lease), 7500);
}

async function start(lease: Lease) {
  lease.renewal = request<State>(PATH, { method: 'POST', body: { owner: lease.owner } });
  await lease.renewal;
  if (current !== lease) throw new Error('음성 전환을 취소했어요.');
  armWatchdog(lease);
  let renewing = false;
  lease.heartbeat = setInterval(() => {
    if (renewing || current !== lease) return;
    renewing = true;
    lease.renewal = request<State>(PATH, { method: 'POST', body: { owner: lease.owner } })
      .then(() => { if (current === lease) armWatchdog(lease); })
      .catch(() => lost(lease)).finally(() => { renewing = false; });
  }, 2000);
  const began = Date.now();
  while (Date.now() - began < 8000) {
    if (current !== lease) throw new Error('음성 연결이 끊겼어요. 다시 눌러 주세요.');
    const state = await request<State>(PATH);
    if (state.owner !== lease.owner) throw new Error('음성 사용 상태가 바뀌었어요. 다시 눌러 주세요.');
    if (state.acknowledged || (!state.board_present && Date.now() - began > 700)) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 120));
  }
  throw new Error('외부 마이크 전환을 확인하지 못했어요. 잠시 후 다시 눌러 주세요.');
}

/** Hold Pi input until this phone capture/playback has stopped. Share across phases. */
export async function holdPhoneAudio(onLost?: () => void): Promise<() => void> {
  await releasing;
  if (AppState.currentState && AppState.currentState !== 'active') {
    throw new Error('앱을 연 상태에서 다시 시도해 주세요.');
  }
  if (!current) {
    const lease: Lease = { owner: `phone_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      holders: new Map(), ready: Promise.resolve(), renewal: Promise.resolve() };
    current = lease;
    lease.appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') lost(lease);
    });
    lease.ready = start(lease);
  }
  const lease = current;
  const key = Symbol();
  lease.holders.set(key, onLost);
  const release = () => {
    lease.holders.delete(key);
    if (lease.holders.size === 0) close(lease);
  };
  try {
    await lease.ready;
    if (current !== lease) throw new Error('음성 연결이 끊겼어요.');
    return release;
  } catch (error) {
    release();
    throw error;
  }
}
