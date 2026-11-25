import { colors } from '@/constants/Colors';

/**
 * 고대비 화면 색 규칙 — 배치는 그대로 두고 색만 팔레트의 더 진한 단계로 바꾼다 (iOS '대비 증가' 방식)
 *  - 글자: 7:1 이상 (WCAG AAA)
 *  - 테두리 · 아이콘: 3:1 이상 (WCAG 1.4.11), 가능하면 7:1
 * 표에 없는 색은 그대로 쓴다 (검정 · 흰색 · 파랑 · 연한 배경은 이미 대비가 충분)
 */
const COMMON: Record<string, string> = {
  // 회색 글자 · 테두리 → 검정 / 진회색
  [colors.white.darkActive]: colors.black.normal, // 4.7:1 → 21:1
  [colors.white.darker]: colors.black.normal, // 7:1 → 21:1
  [colors.white.darkHover]: colors.white.darker, // 2.8:1 → 7:1
  // 빨강 · 초록은 Dark 단계로 (흰 글자 위에서도 8:1 이상)
  [colors.red.normal]: colors.red.dark, // 5.9:1 → 8.4:1
  [colors.green.normal]: colors.green.dark, // 5.4:1 → 8.1:1
  // 노랑은 흰 배경에서 거의 안 보여서 Darker 로
  [colors.yellow.normal]: colors.yellow.darker, // 1.7:1 → 9.6:1
  // 주황 · 갈색 포인트 → 메인(파랑) · 검정
  [colors.orange.normal]: colors.blue.normal, // 흰 글자 3.3:1 → 8.2:1
  [colors.orange.normalActive]: colors.blue.normalActive,
  [colors.box.text]: colors.black.normal,
  [colors.box.border]: colors.yellow.darker,
  [colors.splash.text]: colors.black.normal,
};

// 배경으로도 쓰는 연회색은 테두리일 때만 진하게 (배경은 검정 글자와 대비가 충분)
const BORDER_ONLY: Record<string, string> = {
  [colors.white.dark]: colors.white.darker, // 1.8:1 → 7:1
  [colors.white.normalActive]: colors.white.darker,
};

/** 고대비 색. prop 이 border 계열이면 테두리 규칙도 적용 */
export function toHighContrast(color: string, prop = 'color') {
  if (prop.startsWith('border') && BORDER_ONLY[color]) return BORDER_ONLY[color];
  return COMMON[color] ?? color;
}
