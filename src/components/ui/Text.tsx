import { Text as RNText, type TextProps } from 'react-native';
import { colors } from '@/constants/Colors';
import { useContrast } from '@/hooks/useContrast';
import { useLargeText } from '@/stores/settings';

/**
 * 폰트 파일 등록용 맵 — app/_layout.tsx 의 useFonts 에 그대로 넣어서 사용
 *   const [loaded, error] = useFonts(FONTS);
 */
export const FONTS = {
    'Pretendard-Regular': require('@assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Medium': require('@assets/fonts/Pretendard-Medium.otf'),
    'Pretendard-SemiBold': require('@assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('@assets/fonts/Pretendard-Bold.otf'),
    'Pretendard-ExtraBold': require('@assets/fonts/Pretendard-ExtraBold.otf'),
    'Pretendard-Black': require('@assets/fonts/Pretendard-Black.otf'),
    };

    const R = 'Pretendard-Regular';
    const M = 'Pretendard-Medium';
    const SB = 'Pretendard-SemiBold';
    const B = 'Pretendard-Bold';
    const EB = 'Pretendard-ExtraBold';
    const BL = 'Pretendard-Black';

    /**
     * 피그마 타이포 스타일 (굵기 + 크기)
     * 사용: <Text variant="bold28">제목</Text>
     */
    const variants = {
    // Black
    black64: { fontFamily: BL, fontSize: 64 },
    black48: { fontFamily: BL, fontSize: 48 },
    black36: { fontFamily: BL, fontSize: 36 },
    black32: { fontFamily: BL, fontSize: 32 },
    black28: { fontFamily: BL, fontSize: 28 },
    black26: { fontFamily: BL, fontSize: 26 },

    // ExtraBold
    extrabold48: { fontFamily: EB, fontSize: 48 },
    extrabold36: { fontFamily: EB, fontSize: 36 },
    extrabold32: { fontFamily: EB, fontSize: 32 },
    extrabold28: { fontFamily: EB, fontSize: 28 },
    extrabold26: { fontFamily: EB, fontSize: 26 },

    // Bold
    bold48: { fontFamily: B, fontSize: 48 },
    bold36: { fontFamily: B, fontSize: 36 },
    bold32: { fontFamily: B, fontSize: 32 },
    bold28: { fontFamily: B, fontSize: 28 },
    bold26: { fontFamily: B, fontSize: 26 },
    bold24: { fontFamily: B, fontSize: 24 },
    bold22: { fontFamily: B, fontSize: 22 },
    bold20: { fontFamily: B, fontSize: 20 },
    bold16: { fontFamily: B, fontSize: 16 },

    // SemiBold
    semibold48: { fontFamily: SB, fontSize: 48 },
    semibold36: { fontFamily: SB, fontSize: 36 },
    semibold32: { fontFamily: SB, fontSize: 32 },
    semibold28: { fontFamily: SB, fontSize: 28 },
    semibold26: { fontFamily: SB, fontSize: 26 },
    semibold22: { fontFamily: SB, fontSize: 22 },
    semibold20: { fontFamily: SB, fontSize: 20 },
    semibold18: { fontFamily: SB, fontSize: 18 },
    semibold16: { fontFamily: SB, fontSize: 16 },

    // Medium
    medium48: { fontFamily: M, fontSize: 48 },
    medium36: { fontFamily: M, fontSize: 36 },
    medium32: { fontFamily: M, fontSize: 32 },
    medium28: { fontFamily: M, fontSize: 28 },
    medium26: { fontFamily: M, fontSize: 26 },
    medium22: { fontFamily: M, fontSize: 22 },
    medium20: { fontFamily: M, fontSize: 20 },
    medium18: { fontFamily: M, fontSize: 18 },

    // Regular
    regular48: { fontFamily: R, fontSize: 48 },
    regular36: { fontFamily: R, fontSize: 36 },
    regular32: { fontFamily: R, fontSize: 32 },
    regular28: { fontFamily: R, fontSize: 28 },
    regular26: { fontFamily: R, fontSize: 26 },
    regular24: { fontFamily: R, fontSize: 24 },
    regular20: { fontFamily: R, fontSize: 20 },
    regular16: { fontFamily: R, fontSize: 16 },
    regular15: { fontFamily: R, fontSize: 15 },
} as const;

export type TextVariant = keyof typeof variants;

/**
 * 큰 글자 설정일 때 크기 (피그마 타이포 단계 중 약 1.25배, 최대 36px)
 * 굵기는 그대로 두고 같은 굵기의 다음 크기로 바꾼다. 예: regular15 → regular20, bold28 → bold32
 */
const LARGE_SIZES: Record<number, number> = {
    15: 20,
    16: 20,
    18: 22,
    20: 26,
    22: 28,
    24: 28,
    26: 32,
    28: 32,
    32: 36,
};

export function toLargeVariant(variant: TextVariant): TextVariant {
    const [, weight, size] = variant.match(/^([a-z]+)(\d+)$/) ?? [];
    const next = `${weight}${LARGE_SIZES[Number(size)] ?? size}`;
    return next in variants ? (next as TextVariant) : variant;
}

type Props = TextProps & {
    variant?: TextVariant;
    color?: string;
};

export function Text({ variant = 'regular16', color = colors.black.normal, style, ...rest }: Props) {
    const largeText = useLargeText();
    const contrast = useContrast();
    const size = largeText ? toLargeVariant(variant) : variant;
    return <RNText style={[variants[size], { color: contrast.color(color) }, style]} {...rest} />;
}