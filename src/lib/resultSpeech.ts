import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync } from 'expo-audio';
import { createStore } from '@/lib/createStore';
import { speechSource } from '@/lib/voice';
import { settingsStore } from '@/stores/settings';
import type { TrackedRequest } from '@/stores/requests';
import { isInProgress } from '@/utils/request';

// A single player survives navigation and prevents duplicate result announcements.
let player: ReturnType<typeof createAudioPlayer> | null = null;
let subscription: { remove(): void } | null = null;
let generation = 0;
const spoken = new Set<string>();
export const resultSpeechStore = createStore<{ error: string | null }>({ error: null });

function ready(request: TrackedRequest | null) {
  return !!request?.message && !request.lost_message && !request.superseded_by &&
    !isInProgress(request.status) && !(request.status === 'awaiting_confirmation' &&
      (request.decided || !request.confirmation_expires_at ||
        Date.parse(request.confirmation_expires_at) <= Date.now()));
}

export async function playResultSpeech(request: TrackedRequest | null, automatic = false) {
  if (!request || !ready(request)) return;
  const settings = settingsStore.get();
  const key = `${request.request_id}:${request.status}`;
  if (automatic && (!settings.voiceGuide || spoken.has(key))) return;
  spoken.add(key);
  const token = ++generation;
  resultSpeechStore.set(() => ({ error: null }));
  try {
    player?.pause();
    await setIsAudioActiveAsync(true);
    if (token !== generation) return;
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true,
      shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' });
    const source = await speechSource(request.request_id, settings.voiceSpeed);
    if (token !== generation) return;
    if (!player) {
      player = createAudioPlayer(null);
      subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (status.error) {
          console.warn('[voice] 결과 음성 재생 실패', status.error);
          resultSpeechStore.set(() => ({ error: '음성을 재생하지 못했어요. 결과 음성으로 듣기를 다시 눌러 주세요.' }));
        }
      });
    }
    player.volume = 1;
    player.muted = false;
    player.replace(source);
    player.play();
  } catch (error) {
    if (token !== generation) return;
    console.warn('[voice] 결과 음성 재생 실패', error);
    resultSpeechStore.set(() => ({ error: '음성을 재생하지 못했어요. 결과 음성으로 듣기를 다시 눌러 주세요.' }));
  }
}

export function pauseResultSpeech() {
  generation++;
  player?.pause();
}

export function disposeResultSpeech() {
  pauseResultSpeech();
  subscription?.remove();
  subscription = null;
  player?.remove();
  player = null;
}
