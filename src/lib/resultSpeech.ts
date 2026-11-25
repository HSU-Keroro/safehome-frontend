import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync } from 'expo-audio';
import { createStore } from '@/lib/createStore';
import { speechSource } from '@/lib/voice';
import { settingsStore } from '@/stores/settings';
import type { TrackedRequest } from '@/stores/requests';
import { isInProgress } from '@/utils/request';
import { holdPhoneAudio } from '@/lib/inputLease';

// A single player survives navigation and prevents duplicate result announcements.
let player: ReturnType<typeof createAudioPlayer> | null = null;
let subscription: { remove(): void } | null = null;
let generation = 0;
let releasePlayback: (() => void) | null = null;
let playbackDeadline: ReturnType<typeof setTimeout> | null = null;
function finishPlayback() {
  if (playbackDeadline) clearTimeout(playbackDeadline);
  playbackDeadline = null;
  releasePlayback?.();
  releasePlayback = null;
}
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
  // WS/pending sync also exposes board requests on the phone. Only requests
  // submitted by this app own automatic phone speech; the board reads its own.
  // Keep explicit "음성으로 듣기" available as a deliberate phone replay.
  if (automatic && request.started_at === null) return;
  const settings = settingsStore.get();
  const key = `${request.request_id}:${request.status}`;
  if (automatic && (!settings.voiceGuide || spoken.has(key))) return;
  spoken.add(key);
  const token = ++generation;
  resultSpeechStore.set(() => ({ error: null }));
  try {
    player?.pause();
    finishPlayback();
    const release = await holdPhoneAudio(() => {
      player?.pause();
      generation++;
      finishPlayback();
    });
    if (token !== generation) { release(); return; }
    releasePlayback = release;
    playbackDeadline = setTimeout(() => { player?.pause(); finishPlayback(); }, 90000);
    await setIsAudioActiveAsync(true);
    if (token !== generation) return;
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true,
      shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' });
    const source = await speechSource(request.request_id, settings.voiceSpeed);
    if (token !== generation) return;
    if (!player) {
      player = createAudioPlayer(null);
      subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) finishPlayback();
        if (status.error) {
          finishPlayback();
          console.warn('[voice] 결과 음성 재생 실패', status.error);
          resultSpeechStore.set(() => ({ error: '음성 재생 실패 · 음성으로 듣기를 다시 눌러 주세요.' }));
        }
      });
    }
    player.volume = 1;
    player.muted = false;
    player.replace(source);
    player.play();
  } catch (error) {
    if (token !== generation) return;
    finishPlayback();
    console.warn('[voice] 결과 음성 재생 실패', error);
    resultSpeechStore.set(() => ({ error: '음성 재생 실패 · 음성으로 듣기를 다시 눌러 주세요.' }));
  }
}

/** Results received with automatic guidance off should not all replay when it is enabled. */
export function skipAutomaticSpeech(requests: TrackedRequest[]) {
  for (const request of requests) {
    if (ready(request)) spoken.add(`${request.request_id}:${request.status}`);
  }
}

export function pauseResultSpeech() {
  generation++;
  player?.pause();
  finishPlayback();
}

export function disposeResultSpeech() {
  pauseResultSpeech();
  subscription?.remove();
  subscription = null;
  player?.remove();
  player = null;
}
