import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

/** The height of the window that the sizes of this screen were drawn for, and the height of the flame there. The flame gives up the height that a shorter window lacks. */
const DESIGN_HEIGHT = 844;
const FLAME_HEIGHT = 290;
const MIN_FLAME_HEIGHT = 140;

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
    const { height } = useWindowDimensions();
    useBlockBackButton();
    if (celebration === null) return null;
    const { from, to, week, pledge } = celebration;
    const nextDay = to + 1;

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.hero}>
                <Flame streak={to} height={Math.min(FLAME_HEIGHT, Math.max(MIN_FLAME_HEIGHT, FLAME_HEIGHT - (DESIGN_HEIGHT - height)))} />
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
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 24,
        backgroundColor: colors.page
    },
    hero: {
        alignItems: 'center'
    },
    number: {
        marginTop: 8,
        color: colors.reward,
        fontFamily: fonts.bold,
        fontSize: 120,
        fontVariant: ['tabular-nums'],
        lineHeight: 132
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 26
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
