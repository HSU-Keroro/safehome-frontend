import { router } from 'expo-router';
import { useState } from 'react';
import { SpeakingScreen } from '@/features/speaking/SpeakingScreen';

// TODO: 온디바이스 음성 인식으로 교체
const MOCK_TRANSCRIPT = '외출할게';

export default function Speaking() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);

  const startListening = () => {
    setTranscript(null);
    setListening(true);
  };

  const stopListening = () => {
    setListening(false);
    setTranscript(MOCK_TRANSCRIPT);
  };

  return (
    <SpeakingScreen
      listening={listening}
      transcript={transcript}
      onPressBack={() => router.back()}
      onPressMic={listening ? stopListening : startListening}
      onPressExecute={() => {
        // TODO: 인식한 말로 명령 실행 (예: "외출할게" → 외출 루틴)
      }}
      onPressRetry={startListening}
      onPressCancel={() => router.back()}
    />
  );
}
