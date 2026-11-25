import { File, UploadType } from 'expo-file-system';
import { API_BASE_URL } from '@/lib/config';
import { ENDPOINTS } from '@/lib/endpoints';
import { ApiError, NetworkError, getAuthHeaders } from '@/lib/http';
import type { VoiceSpeed } from '@/features/setting/types';

/**
 * 휴대폰 녹음 → 백엔드 → 기기 안 STT. 인식한 말만 돌려준다 (실행은 하지 않음)
 * 녹음 파일 내용 자체를 본문으로 보낸다. 변환(m4a → WAV)은 백엔드가 한다
 * 사용: const text = await transcribeRecording(recorder.uri);
 */
export async function transcribeRecording(uri: string) {
  if (!API_BASE_URL) {
    throw new NetworkError('서버 주소가 설정되지 않았어요. (.env 의 EXPO_PUBLIC_API_URL)');
  }
  const type = uri.endsWith('.3gp') ? 'audio/3gpp' : uri.endsWith('.wav') ? 'audio/wav' : 'audio/mp4';
  let res: { status: number; body: string };
  try {
    // RN 의 fetch + Blob 은 파일 내용을 보내지 못한다 → 파일을 그대로 올리는 expo-file-system 업로드
    res = await new File(uri).upload(`${API_BASE_URL}${ENDPOINTS.transcription}`, {
      httpMethod: 'POST',
      uploadType: UploadType.BINARY_CONTENT,
      headers: { ...(await getAuthHeaders()), 'Content-Type': type },
    });
  } catch {
    throw new NetworkError('녹음을 보내지 못했어요. 네트워크를 확인해 주세요.');
  }
  let data: { text?: unknown; error?: { code?: string; message?: string } } | null = null;
  try {
    data = JSON.parse(res.body);
  } catch {
    data = null;
  }
  if (res.status < 200 || res.status >= 300) {
    const error = data?.error;
    throw new ApiError(res.status, error?.code ?? 'UNKNOWN', error?.message ?? '말씀을 알아듣지 못했어요.');
  }
  return typeof data?.text === 'string' ? data.text.trim() : '';
}

/** 설정의 음성 속도 → 음성 합성 속도 (1.0 = 기본) */
const SPEED: Record<VoiceSpeed, number> = { slow: 0.65, normal: 1.0, fast: 1.5 };

/**
 * 요청 결과를 읽어 주는 음성. 문장은 백엔드가 검증된 결과로 만든다 (모델 답변 아님)
 * 사용: player.replace(await speechSource(id, 'slow'));
 */
export async function speechSource(requestId: string, speed: VoiceSpeed) {
  return {
    uri: `${API_BASE_URL}${ENDPOINTS.speech(requestId)}?speed=${SPEED[speed]}`,
    headers: await getAuthHeaders(),
  };
}

/**
 * 확인 질문에 대한 짧은 대답만 승인 · 취소로 본다. '응?' 처럼 되묻는 말은 아님
 * 파이 음성(dialogue_policy.confirmation)과 같은 목록
 */
const APPROVE = new Set(['응', '네', '예', '어', '그래', '좋아', '해줘', '네해주세요', '응해줘', '그래해줘',
  '그렇게해줘', '그래그렇게해줘', '진행해', '진행해줘']);
const CANCEL = new Set(['아니', '아니요', '취소', '취소해', '취소해줘', '아니취소해', '하지마', '그냥둬', '아니냅둬']);

export function voiceDecision(text: string): 'approve' | 'cancel' | null {
  const t = text.normalize('NFC').replace(/[\s,.!。！]/g, '');
  if (APPROVE.has(t)) return 'approve';
  if (CANCEL.has(t.replace(/[?？]+$/, ''))) return 'cancel';
  return null;
}
