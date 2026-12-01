import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { showFinishMessage } from '@/session/review';
import { clearStreakCelebration, streakCelebrationStore } from '@/streak/celebration';
import { colors, fonts } from '@/theme';

/** How long the old number stays before it changes to the new one. */
const ROLL_DELAY_MS = 900;

/** Draw the streak number. It shows the old one, and then the new one with a small pop. */
function StreakNumber({ from, to }: { from: number; to: number }) {
    const [shown, setShown] = useState(from);
    const [scale] = useState(() => new Animated.Value(1));

    useEffect(() => {
        const timer = setTimeout(() => {
            setShown(to);
            Animated.sequence([
                Animated.timing(scale, { toValue: 1.15, duration: 150, useNativeDriver: true }),
                Animated.timing(scale, { toValue: 1, duration: 250, useNativeDriver: true })
            ]).start();
        }, ROLL_DELAY_MS);
        return () => { clearTimeout(timer); };
    }, [to, scale]);

    return (
        <Animated.Text accessibilityLabel={String(to)} style={[styles.number, { transform: [{ scale }] }]}>
            {shown}
        </Animated.Text>
    );
}

/** Draw the flame. It sways a little, like a real one. */
function Flame() {
    const [scale] = useState(() => new Animated.Value(1));

    useEffect(() => {
        const sway = Animated.loop(Animated.sequence([
            Animated.timing(scale, { toValue: 1.05, duration: 1400, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 0.97, duration: 1400, useNativeDriver: true })
        ]));
        sway.start();
        return () => { sway.stop(); };
    }, [scale]);

    return <Animated.Text accessibilityElementsHidden style={[styles.flame, { transform: [{ scale }] }]}>🔥</Animated.Text>;
}

/** Draw the screen that celebrates the first session of the day: the streak growing next to the flame, and a promise to come back. */
export default function StreakScreen() {
    const t = useT();
    const router = useRouter();
    const { celebration } = useStore(streakCelebrationStore);
    useBlockBackButton();
    if (celebration === null) return null;
    const { from, to, pledge } = celebration;
    const nextDay = to + 1;

    /** Leave the celebration, open the Dashboard, and tell that the session was saved. */
    function handleContinue(): void {
        clearStreakCelebration();
        router.dismissTo('/dashboard');
        showFinishMessage('saved');
    }

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.hero}>
                <StreakNumber from={from} to={to} />
                <Flame />
            </View>
            <Text style={styles.label}>{to === 1 ? t('streak.celebration.dayOne') : t('streak.celebration.dayOther')}</Text>
            <View style={styles.message}>
                <Text style={styles.messageLine}>{to === 1 ? t('streak.celebration.started') : t('streak.celebration.continued')}</Text>
                <Text style={styles.messageLine}>{t('streak.celebration.comeBack', { nextDay })}</Text>
            </View>
            <View style={styles.button}>
                <Button label={pledge.say(nextDay)} onPress={handleContinue} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 24,
        backgroundColor: colors.page
    },
    hero: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    number: {
        color: colors.cta,
        fontFamily: fonts.bold,
        fontSize: 120,
        fontVariant: ['tabular-nums'],
        lineHeight: 140
    },
    flame: {
        fontSize: 120,
        lineHeight: 140
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 26
    },
    message: {
        alignItems: 'center',
        gap: 4,
        marginTop: 24
    },
    messageLine: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 20,
        lineHeight: 28,
        textAlign: 'center'
    },
    button: {
        alignSelf: 'stretch',
        marginTop: 24
    }
});
