/** 숫자만 → 010-1234-5678 형태로 표시 */
export function formatPhone(digits: string) {
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

/**
 * 입력창 글자 → 저장할 숫자
 * 하이픈만 지워진 경우(숫자는 그대로)엔 숫자 하나를 지워서 백스페이스가 막히지 않게 한다
 */
export function nextPhoneDigits(prev: string, text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 11);
  if (digits === prev && text.length < formatPhone(prev).length) {
    return prev.slice(0, -1);
  }
  return digits;
}

/** 휴대폰 번호 형식인지 (010으로 시작하는 11자리) */
export function isValidPhone(digits: string) {
  return /^01[016789]\d{7,8}$/.test(digits);
}