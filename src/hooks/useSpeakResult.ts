import { useEffect } from 'react';
import { playResultSpeech } from '@/lib/resultSpeech';
import { settingsStore } from '@/stores/settings';
import type { TrackedRequest } from '@/stores/requests';

/** Visible questions and manual replay share the app's single player. */
export function useSpeakResult(request: TrackedRequest | null) {
  const voiceGuide = settingsStore.useSelector((s) => s.voiceGuide);
  useEffect(() => {
    void playResultSpeech(request, true);
  }, [request, voiceGuide]);
  return () => { void playResultSpeech(request); };
}
