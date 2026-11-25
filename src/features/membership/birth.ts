/**
 * 생년월일 입력 도우미
 * 상태에는 숫자(YYYYMMDD)만 저장하고, 화면에는 'YYYY년 MM월 DD일' 로 보여준다.
 */

export function formatBirth(digits: string) {
  let out = digits.slice(0, 4);
  if (digits.length > 4) out += `년 ${digits.slice(4, 6)}`;
  if (digits.length > 6) out += `월 ${digits.slice(6, 8)}`;
  if (digits.length === 8) out += '일';
  return out;
}

/**
 * TextInput 의 onChangeText 값 → 다음 숫자 상태
 * '일' 같은 글자를 지우면 숫자가 그대로라 다시 붙어버리므로, 그때는 숫자 하나를 지운다.
 */
export function nextBirthDigits(prev: string, text: string) {
  const next = text.replace(/\D/g, '').slice(0, 8);
  if (next === prev && text.length < formatBirth(prev).length) return next.slice(0, -1);
  return next;
}

/** 만 나이. 날짜가 완성되지 않았거나 잘못되었으면 null */
export function calcAge(digits: string, today = new Date()) {
  if (digits.length !== 8) return null;

  const y = Number(digits.slice(0, 4));
  const m = Number(digits.slice(4, 6));
  const d = Number(digits.slice(6, 8));
  const birth = new Date(y, m - 1, d);
  if (birth.getFullYear() !== y || birth.getMonth() !== m - 1 || birth.getDate() !== d) return null;
  if (birth > today) return null;

  const hadBirthday =
    today.getMonth() > m - 1 || (today.getMonth() === m - 1 && today.getDate() >= d);
  return today.getFullYear() - y - (hadBirthday ? 0 : 1);
}
