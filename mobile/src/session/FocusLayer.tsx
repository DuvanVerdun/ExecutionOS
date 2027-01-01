import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PauseIcon, PlayIcon, StopIcon } from '@/components/icons';
import { useT } from '@/i18n/i18n';
import { formatDuration } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { ActiveSession } from '@/types/session';
import { Entering } from './Entering';
import { fittingFontSize, POP, type SessionPhase, type Timing } from './motion';
import { SessionRing } from './SessionRing';
import { SharedPart } from './SharedPart';
import { pauseSession, resumeSession } from './timer';

const MISSION_SIZE = 18;
const TARGET_SIZE = 16;

const SHOW_BUTTONS: Timing = { delay: 420, duration: 450, easing: POP };

interface FocusLayerProps {
    phase: SessionPhase;
    session: ActiveSession;
    onStop: () => void;
}

/** Draw the Focus side of the session screen: the ring with the mission and the running time, and the buttons that pause and stop. */
export function FocusLayer({ phase, session, onStop }: FocusLayerProps) {
    const t = useT();
    const { width, height } = useWindowDimensions();
    const [wasRunning, setWasRunning] = useState(session.isTimerRunning);
    const ringSize = Math.min(width - 32, height * 0.7, 480);
    const insideWidth = ringSize * 0.66;
    const isShown = phase === 'focus';
    const showsRunning = isShown ? session.isTimerRunning : wasRunning;
    const time = formatDuration(session.actualTimeSeconds);
    const timeSize = fittingFontSize(time, ringSize * 0.2, insideWidth);

    /** Pause the session, or resume it. */
    function handlePauseResume(): void {
        if (session.isTimerRunning) pauseSession();
        else resumeSession();
    }

    /** Stop the session. The pause button stays as it was while it leaves. */
    function handleStop(): void {
        setWasRunning(session.isTimerRunning);
        onStop();
    }

    return (
        <SafeAreaView aria-hidden={!isShown} pointerEvents={isShown ? 'auto' : 'none'} style={[styles.layer, isShown && styles.shownLayer]}>
            <View style={[styles.ring, { width: ringSize, height: ringSize }]}>
                <SharedPart layer="focus" part="ring" size={ringSize} style={StyleSheet.absoluteFill}>
                    <SessionRing isBoldOnReview={session.reviewDesign === 'sheet'} percentage={session.percentageCompleted} phase={phase} size={ringSize} />
                </SharedPart>
                <View style={[styles.inside, { width: insideWidth }]}>
                    <View style={styles.top}>
                        <SharedPart layer="focus" part="mission" size={MISSION_SIZE}>
                            <Text numberOfLines={3} style={styles.mission} textBreakStrategy="balanced">{session.currentMission}</Text>
                        </SharedPart>
                        <SharedPart layer="focus" part="target" size={TARGET_SIZE}>
                            <Text style={styles.target}>{t('review.target', { time: formatDuration(session.targetTimeSeconds) })}</Text>
                        </SharedPart>
                    </View>
                    <SharedPart layer="focus" part="time" size={timeSize}>
                        <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.time, { fontSize: timeSize }]}>{time}</Text>
                    </SharedPart>
                    <View style={styles.buttons}>
                        <Entering from="small" isShown={isShown} timing={SHOW_BUTTONS}>
                            <Pressable
                                accessibilityLabel={showsRunning ? t('focus.pause') : t('focus.resume')}
                                accessibilityRole="button"
                                style={styles.button}
                                onPress={handlePauseResume}
                            >
                                {showsRunning ? <PauseIcon color={colors.text} /> : <PlayIcon color={colors.text} />}
                            </Pressable>
                        </Entering>
                        <Entering from="small" isShown={isShown} timing={SHOW_BUTTONS}>
                            <Pressable accessibilityLabel={t('focus.stop')} accessibilityRole="button" style={styles.button} onPress={handleStop}>
                                <StopIcon color={colors.text} />
                            </Pressable>
                        </Entering>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    layer: {
        ...StyleSheet.absoluteFill,
        alignItems: 'center',
        justifyContent: 'center'
    },
    shownLayer: {
        zIndex: 1
    },
    ring: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    inside: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    top: {
        alignItems: 'center',
        gap: 4
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: MISSION_SIZE,
        lineHeight: 24,
        textAlign: 'center'
    },
    target: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: TARGET_SIZE
    },
    time: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontVariant: ['tabular-nums'],
        textAlign: 'center'
    },
    buttons: {
        flexDirection: 'row',
        gap: 16
    },
    button: {
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.surface
    }
});
