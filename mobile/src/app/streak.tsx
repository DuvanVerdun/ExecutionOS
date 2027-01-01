import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { RiseIn } from '@/components/RiseIn';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { continueFromStreakCelebration, streakCelebrationStore } from '@/streak/celebration';
import { Flame } from '@/streak/Flame';
import { StreakWeek } from '@/streak/StreakWeek';
import { colors, fonts } from '@/theme';

/** How long the old number stays before it changes to the new one. */
const ROLL_DELAY_MS = 900;

/** When each line of the message and the button come in, after the number has changed. */
const MESSAGE_DELAY_MS = 1700;
const COME_BACK_DELAY_MS = 2000;
const BUTTON_DELAY_MS = 2500;

/** The window that this screen is drawn for, the same as in the phone layout of the web. It scales to fit any other. */
const DESIGN = { width: 390, height: 844 };
const MIN_SCALE = 0.7;
const MAX_SCALE = 1.25;

const FLAME_HEIGHT = 290;

/** Return how big the drawing is shown, so that it fits the part of the window inside the safe area. */
function useDesignScale(): number {
    const { width, height } = useWindowDimensions();
    const { top, bottom } = useSafeAreaInsets();
    return Math.max(MIN_SCALE, Math.min(MAX_SCALE, width / DESIGN.width, (height - top - bottom) / DESIGN.height));
}

/** Return the size of the flame for a streak, from 0 to 1. It is small on day 1 and whole from day 10. */
function getFlameSize(streak: number): number {
    return Math.min(1, 0.6 + streak * 0.04);
}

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

/** Draw the screen that celebrates the first session of the day: the flame over the streak that grows, the days of this week, and a promise to come back. */
export default function StreakScreen() {
    const t = useT();
    const { celebration } = useStore(streakCelebrationStore);
    const scale = useDesignScale();
    useBlockBackButton();
    if (celebration === null) return null;
    const { from, to, week, pledge } = celebration;
    const nextDay = to + 1;

    return (
        <SafeAreaView style={styles.screen}>
            <View style={[styles.column, { transform: [{ scale }] }]}>
                <View style={styles.hero}>
                    <Flame size={getFlameSize(to)} height={FLAME_HEIGHT} hops="once" />
                    <StreakNumber from={from} to={to} />
                    <Text style={styles.label}>{to === 1 ? t('streak.celebration.dayOne') : t('streak.celebration.dayOther')}</Text>
                </View>
                <View style={styles.message}>
                    <RiseIn delay={MESSAGE_DELAY_MS}>
                        <Text style={styles.messageLine}>{to === 1 ? t('streak.celebration.started') : t('streak.celebration.continued')}</Text>
                    </RiseIn>
                    <RiseIn delay={COME_BACK_DELAY_MS}>
                        <Text style={styles.messageLine}>{t('streak.celebration.comeBack', { nextDay })}</Text>
                    </RiseIn>
                </View>
                <StreakWeek week={week} />
                <RiseIn delay={BUTTON_DELAY_MS} style={styles.button}>
                    <Button label={pledge.say(nextDay)} tone="reward" onPress={continueFromStreakCelebration} />
                </RiseIn>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: colors.page
    },
    column: {
        alignItems: 'center',
        justifyContent: 'space-between',
        width: DESIGN.width,
        height: DESIGN.height,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 32
    },
    hero: {
        alignItems: 'center'
    },
    number: {
        marginTop: 16,
        color: colors.reward,
        fontFamily: fonts.bold,
        fontSize: 128,
        fontVariant: ['tabular-nums'],
        lineHeight: 134
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 28,
        lineHeight: 35
    },
    message: {
        gap: 4
    },
    messageLine: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 19,
        lineHeight: 26,
        textAlign: 'center'
    },
    button: {
        alignSelf: 'stretch'
    }
});
