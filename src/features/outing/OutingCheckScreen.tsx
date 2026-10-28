import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { Image } from 'expo-image';

type Props = {
    lastCheckedAt: string;
    items: string[];
    onStart: () => void;
    onVoice: () => void;
    };

    export function OutingCheckScreen({ lastCheckedAt, items, onStart, onVoice }: Props) {
    return (
        <SafeAreaView style={styles.container}>
        <View style={styles.header}>
            <Text variant="bold28">{'외출 전 30초만\n확인할게요'}</Text>
            <Text variant="regular16" color={colors.white.darker}>
            앱을 조작하지 않아도 '나갈게' 라고 말하면 시작해요
            </Text>
        </View>

        <View style={styles.statusCard}>
            <Text variant="regular16" color={colors.white.darker}>
            현재 안전 상태
            </Text>
            <View style={styles.statusRow}>
            <Text variant="bold32">점검 필요</Text>
            <Image
                    source={require('@assets/images/icons/siren.png')}
                    style={styles.statusIcon}
                    contentFit="contain"
                />
            </View>
            <Text variant="regular15" color={colors.white.darkActive}>
            마지막 전체 점검 | {lastCheckedAt}
            </Text>
        </View>

        <View style={styles.itemsCard}>
            <Text variant="semibold18">이번에 확인할 항목</Text>
            <Text variant="regular15" color={colors.white.darker}>
            {items.join(' · ')}
            </Text>
        </View>

        <View style={styles.buttons}>
            <Pressable
            onPress={onStart}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
            <Text variant="bold24" color={colors.white.normal}>
                외출 안전 점검 시작
            </Text>
            </Pressable>

            <Pressable
            onPress={onVoice}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
            <Text variant="bold24">"나갈게" 라고 말하기</Text>
            </Pressable>
        </View>

        <Text variant="regular15">인터넷이 끊겨도 음성 인식과 안전 점검이 계속됩니다.</Text>
        </SafeAreaView>
    );
    }

    const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
        gap: 24,
    },
    header: {
        gap: 16,
    },
    statusCard: {
        padding: 16,
        gap: 8,
        borderWidth: 2,
        borderRadius: 10,
        borderColor: colors.red.normal,
        backgroundColor: colors.red.light,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    statusIcon: {
        width: 40,
        height: 40,
    },
    itemsCard: {
        padding: 16,
        gap: 8,
        borderWidth: 2,
        borderRadius: 10,
        borderColor: colors.white.dark,
    },
    buttons: {
        gap: 20,
    },
    primaryButton: {
        height: 60,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.black.normal,
    },
    secondaryButton: {
        height: 60,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: colors.white.darkActive,
        backgroundColor: colors.white.dark,
    },
    pressed: {
        opacity: 0.8,
    },
});