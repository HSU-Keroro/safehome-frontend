/**
 * 컬러 팔레트 (피그마 기준)
 *
 * 단계: light → normal → dark → darker (점점 진해짐)
 *  - Hover  : 웹용 상태. 앱에서는 거의 안 씀
 *  - Active : 눌렀을 때(pressed) 색으로 사용
 *
 * 사용: import { colors } from '@/constants/colors';
 *       <View style={{ backgroundColor: colors.blue.normal }} />
 */
export const colors = {
  background: '#FFFFFF',
  white: {
    light: '#FFFFFF',
    lightHover: '#FFFFFF',
    lightActive: '#FFFFFF',
    normal: '#FFFFFF',
    normalHover: '#E6E6E6',
    normalActive: '#CCCCCC',
    dark: '#BFBFBF',
    darkHover: '#999999',
    darkActive: '#737373',
    darker: '#595959',
  },

  black: {
    light: '#E6E6E6',
    lightHover: '#D9D9D9',
    lightActive: '#B0B0B0',
    normal: '#000001',
    normalHover: '#000001',
    normalActive: '#000001',
    dark: '#000001',
    darkHover: '#000001',
    darkActive: '#000000',
    darker: '#000000',
  },

  red: {
    light: '#FBE6E6',
    lightHover: '#F9D9D9',
    lightActive: '#F2B0B0',
    normal: '#D60000',
    normalHover: '#C10000',
    normalActive: '#AB0000',
    dark: '#A10000',
    darkHover: '#800000',
    darkActive: '#600000',
    darker: '#4B0000',
  },

  green: {
    light: '#E6F2EA',
    lightHover: '#D9EBDF',
    lightActive: '#B0D6BD',
    normal: '#007C2A',
    normalHover: '#007026',
    normalActive: '#006322',
    dark: '#005D20',
    darkHover: '#004A19',
    darkActive: '#003813',
    darker: '#002B0F',
  },

  blue: {
    light: '#E6EDF7',
    lightHover: '#D9E4F3',
    lightActive: '#B0C6E7',
    normal: '#0048B0',
    normalHover: '#00419E',
    normalActive: '#003A8D',
    dark: '#003684',
    darkHover: '#002B6A',
    darkActive: '#00204F',
    darker: '#00193E',
  },

  yellow: {
    light: '#FFF8E9',
    lightHover: '#FFF5DE',
    lightActive: '#FFEABB',
    normal: '#FFBA24',
    normalHover: '#E6A720',
    normalActive: '#CC951D',
    dark: '#BF8C1B',
    darkHover: '#997016',
    darkActive: '#735410',
    darker: '#59410D',
  },

  splash: {
    text: '#CE421B',
    background: '#FEDEB2',
  },

  box: {
    text: '#B04628',
    background: '#FFF6EA',
    border: '#D9822B',
  },

  // TODO: 피그마 값으로 확인 (스크린샷에서 추출한 근사값)
  orange: {
    normal: '#E46A45',
    normalActive: '#B4482A',
  },
} as const;
