/**
 * 서버 시각(ISO 8601 UTC) → 기기 시간대로 표시
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** '오후 6:54' */
export function formatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const h = date.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** 오늘이면 '오늘 오후 6:54', 아니면 '11월 5일 오후 6:54' */
export function formatDateTime(iso: string, now: number) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const isToday = new Date(now).toDateString() === date.toDateString();
  const day = isToday ? '오늘' : `${date.getMonth() + 1}월 ${date.getDate()}일`;
  return `${day} ${formatTime(iso)}`;
}

/** '방금 전', '5분 전', '3시간 전', 하루가 넘으면 날짜 */
export function formatAgo(iso: string, now: number) {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return iso;
  const diff = Math.max(0, now - time);
  if (diff < 60_000) return '방금 전';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}분 전`;
  if (diff < DAY_MS) return `${Math.floor(diff / 3_600_000)}시간 전`;
  return formatDateTime(iso, now);
}
