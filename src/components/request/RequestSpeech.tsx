import { useEffect } from 'react';
import { Text } from '@/components/ui/Text';
import { disposeResultSpeech, pauseResultSpeech, playResultSpeech, resultSpeechStore, skipAutomaticSpeech } from '@/lib/resultSpeech';
import { loadSettings, settingsStore } from '@/stores/settings';
import { requestsStore } from '@/stores/requests';

/** App requests keep speaking even when a routine changes screens. */
export function RequestSpeech() {
  const requests = requestsStore.useSelector((s) => s);
  const enabled = settingsStore.useSelector((s) => s.voiceGuide);
  const error = resultSpeechStore.useSelector((s) => s.error);
  useEffect(() => {
    void loadSettings();
    return disposeResultSpeech;
  }, []);
  useEffect(() => {
    if (!enabled) {
      pauseResultSpeech();
      skipAutomaticSpeech(Object.values(requests));
      return;
    }
    for (const request of Object.values(requests)) {
      if (request.started_at !== null) void playResultSpeech(request, true);
    }
  }, [requests, enabled]);
  return error ? <Text accessibilityRole="alert" variant="regular16">{error}</Text> : null;
}
