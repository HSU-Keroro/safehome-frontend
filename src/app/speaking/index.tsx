import { useState } from 'react';
import { RequestDialog } from '@/components/request/RequestDialog';
import { SpeakingScreen } from '@/features/speaking/SpeakingScreen';
import { useSubmitRequest } from '@/hooks/useSubmitRequest';
import { goBackOrMain } from '@/lib/navigation';

// TODO: 온디바이스 음성 인식으로 교체
const MOCK_TRANSCRIPT = '나 외출할게';

export default function Speaking() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const { submit, submitting, submitError, request, dismiss } = useSubmitRequest();

  const startListening = () => {
    setTranscript(null);
    setListening(true);
  };

  const stopListening = () => {
    setListening(false);
    setTranscript(MOCK_TRANSCRIPT);
  };

  return (
    <>
      <SpeakingScreen
        listening={listening}
        transcript={transcript}
        onPressBack={goBackOrMain}
        onPressMic={listening ? stopListening : startListening}
        onPressExecute={() => {
          // 공백만 있는 말은 보내지 않는다
          const text = transcript?.trim();
          if (text) submit({ type: 'text', text });
        }}
        onPressRetry={startListening}
        onPressCancel={goBackOrMain}
      />
      <RequestDialog
        request={request}
        submitting={submitting}
        submitError={submitError}
        onClose={dismiss}
      />
    </>
  );
}
