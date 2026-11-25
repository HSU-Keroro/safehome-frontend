import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { holdPhoneAudio } from '@/lib/inputLease';
import { isInProgress } from '@/utils/request';
import { RequestDialog } from '@/components/request/RequestDialog';
import { SpeakingScreen } from '@/features/speaking/SpeakingScreen';
import { useNow } from '@/hooks/useNow';
import { pauseResultSpeech } from '@/lib/resultSpeech';
import { useSubmitRequest } from '@/hooks/useSubmitRequest';
import { useTrackedRequest } from '@/hooks/useTrackedRequest';
import { errorMessage } from '@/lib/http';
import { goBackOrMain } from '@/lib/navigation';
import { transcribeRecording, voiceDecision } from '@/lib/voice';
import { requestUiStore, setReplyTarget } from '@/stores/requestUi';
import { isAnswerable } from '@/utils/requestPresentation';
import { decideRequest } from '@/stores/requests';

/**
 * 말로 명령하기 — 휴대폰 마이크 녹음 → 기기 안 STT(백엔드 경유) → 인식한 말 확인 → 같은 요청 흐름
 * 확인 질문이 떠 있을 때 '응' · '아니'는 앱 버튼과 같은 승인 · 취소로 보낸다
 */
export default function Speaking() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [listening, setListening] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const { submit, submitting, submitError, request, dismiss, follow } = useSubmitRequest();
  const busyRef = useRef(false);
  const releaseInput = useRef<(() => void) | null>(null);
  const mounted = useRef(true);
  const releaseCapture = () => { releaseInput.current?.(); releaseInput.current = null; };
  useEffect(() => {
    mounted.current = true;
    const stopCapture = () => {
      const release = releaseInput.current;
      releaseInput.current = null;
      // Finish stopping native capture before the board is allowed to listen.
      void recorder.stop().catch(() => {}).finally(() => release?.());
    };
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        stopCapture();
        pauseResultSpeech();
        setListening(false);
      }
    });
    return () => {
      mounted.current = false;
      subscription.remove();
      stopCapture();
    };
  }, [recorder]);
  useEffect(() => {
    // Capture ends before any question/result audio; its player holds its own lease.
    if (request && !isInProgress(request.status)) releaseCapture();
  }, [request]);
  // 확인 창을 닫아도 질문은 서버에 남아 있으므로, 마지막 요청을 따로 따라가며 말로 대답할 수 있게 한다
  const [lastId, setLastId] = useState<string | null>(null);
  const last = useTrackedRequest(lastId);
  const now = useNow(1000);
  const replyTargetId = requestUiStore.useSelector((state) => state.replyTargetId);
  const replyTarget = useTrackedRequest(replyTargetId);
  const answerTarget = replyTargetId ? replyTarget : last;
  const pendingId = answerTarget && isAnswerable(answerTarget, now) ? answerTarget.request_id : null;

  const startListening = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setTranscript(null);
    setVoiceError(null);
    try {
      pauseResultSpeech();
      releaseCapture();
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setVoiceError('마이크 권한이 필요해요. 휴대폰 설정에서 마이크를 허용해 주세요.');
        return;
      }
      releaseCapture();
      releaseInput.current = await holdPhoneAudio(() => {
        releaseInput.current = null;
        void recorder.stop().catch(() => {});
        setListening(false);
        setVoiceError('연결이 끊겨 녹음을 중단했어요. 다시 눌러 주세요.');
      });
      if (!mounted.current || (AppState.currentState && AppState.currentState !== 'active')) {
        releaseCapture();
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      if (!mounted.current || !releaseInput.current) return;
      recorder.record();
      setListening(true);
    } catch (e) {
      releaseCapture();
      console.warn('[voice] 녹음 시작 실패', e);
      setVoiceError(errorMessage(e));
    } finally {
      busyRef.current = false;
    }
  };

  const stopListening = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setListening(false);
    setRecognizing(true);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const uri = recorder.uri;
      if (!uri) throw new Error('녹음 파일 없음');
      const text = await transcribeRecording(uri);
      if (text) setTranscript(text);
      else { releaseCapture(); setVoiceError('말씀을 알아듣지 못했어요. 다시 말해 주세요.'); }
    } catch (e) {
      releaseCapture();
      setVoiceError(e instanceof Error && e.message === '녹음 파일 없음' ? '녹음이 저장되지 않았어요.' : errorMessage(e));
    } finally {
      setRecognizing(false);
      busyRef.current = false;
    }
  };

  const execute = async () => {
    const text = transcript?.trim();
    if (!text) return;
    if (replyTargetId && !pendingId) {
      releaseCapture();
      setVoiceError('이 질문은 이미 처리되었거나 확인 시간이 지났어요. 다시 요청해 주세요.');
      setReplyTarget(null);
      return;
    }
    const decision = pendingId ? voiceDecision(text) : null;
    if (pendingId && decision) {
      // 떠 있는 확인 질문에 대한 짧은 대답 — 앱 버튼과 같은 승인 · 취소
      try {
        await decideRequest(pendingId, decision);
        follow(pendingId);
        setReplyTarget(null);
        setTranscript(null);
      } catch (e) {
        releaseCapture();
        setVoiceError(errorMessage(e));
      }
      return;
    }
    // 그 밖의 말은 새 요청. 확인 질문이 떠 있으면 그 질문에 대한 말로 서버에 알린다
    const id = await submit({ type: 'text', text }, pendingId ?? undefined);
    if (id) {
      setReplyTarget(null);
      setLastId(id);
      setTranscript(null);
    } else releaseCapture();
  };

  return (
    <>
      <SpeakingScreen
        question={pendingId ? answerTarget?.message : null}
        listening={listening}
        recognizing={recognizing}
        transcript={transcript}
        onPressBack={goBackOrMain}
        onPressMic={listening ? stopListening : startListening}
        onPressExecute={execute}
        onPressRetry={startListening}
        onPressCancel={goBackOrMain}
      />
      <RequestDialog
        brief
        request={request}
        submitting={submitting}
        submitError={submitError ?? voiceError}
        onClose={() => {
          setVoiceError(null);
          dismiss();
        }}
      />
    </>
  );
}
