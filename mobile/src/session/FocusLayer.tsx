import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PauseIcon, PlayIcon, StopIcon } from '@/components/icons';
import { useT } from '@/i18n/i18n';
import { formatDuration, formatTargetTime } from '@/lib/durations';
import { colors } from '@/theme';
import type { ActiveSession } from '@/types/session';
import { Entering } from './Entering';
import type { FocusSizes } from './focus-sizes';
import { POP, type SessionPhase, type Timing } from './motion';
import type { Places } from './places';
import { SessionRing } from './SessionRing';
import { SharedPart } from './SharedPart';
import type { FocusPart } from './start-flight';
import { FOCUS_MISSION_SIZE, focusStyles } from './styles';
import { pauseSession, resumeSession } from './timer';

const TARGET_SIZE = 16;

const SHOW_BUTTONS: Timing = { delay: 420, duration: 450, easing: POP };

interface FocusLayerProps {
    phase: SessionPhase;
    session: ActiveSession;
    sizes: FocusSizes;
    /** What remembers where the parts are, for when the session starts. */
    places: Places<FocusPart>;
    onStop: () => void;
}

/** Draw the Focus side of the session screen: the ring with the mission and the running time, and the buttons that pause and stop. */
export function FocusLayer({ phase, session, sizes, places, onStop }: FocusLayerProps) {
    const t = useT();
    const [wasRunning, setWasRunning] = useState(session.isTimerRunning);
    const ringSize = sizes.ring;
    const isShown = phase === 'focus';
    const showsRunning = isShown ? session.isTimerRunning : wasRunning;
    const time = formatDuration(session.actualTimeSeconds);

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
            <View ref={places.ref('ring')} style={[styles.ring, { width: ringSize, height: ringSize }]}>
                <SharedPart layer="focus" part="ring" size={ringSize} style={StyleSheet.absoluteFill}>
                    <SessionRing isBoldOnReview={session.reviewDesign === 'sheet'} percentage={session.percentageCompleted} phase={phase} size={ringSize} />
                </SharedPart>
                <View style={[styles.inside, { width: sizes.inside }]}>
                    <View style={styles.top}>
                        <SharedPart layer="focus" part="mission" size={FOCUS_MISSION_SIZE}>
                            <Text ref={places.ref('mission')} numberOfLines={3} style={focusStyles.mission} textBreakStrategy="balanced">{session.currentMission}</Text>
                        </SharedPart>
                        <SharedPart layer="focus" part="target" size={TARGET_SIZE}>
                            <Text ref={places.ref('target')} style={focusStyles.target}>{t('review.target', { time: formatTargetTime(session.targetTimeSeconds) })}</Text>
                        </SharedPart>
                    </View>
                    <SharedPart layer="focus" part="time" size={sizes.time}>
                        <Text ref={places.ref('time')} adjustsFontSizeToFit numberOfLines={1} style={[focusStyles.time, { fontSize: sizes.time }]}>{time}</Text>
                    </SharedPart>
                    <View style={styles.buttons}>
                        <Entering from="small" isShown={isShown} timing={SHOW_BUTTONS}>
                            <Pressable
                                ref={places.ref('pause')}
                                accessibilityLabel={showsRunning ? t('focus.pause') : t('focus.resume')}
                                accessibilityRole="button"
                                style={focusStyles.button}
                                onPress={handlePauseResume}
                            >
                                {showsRunning ? <PauseIcon color={colors.text} /> : <PlayIcon color={colors.text} />}
                            </Pressable>
                        </Entering>
                        <Entering from="small" isShown={isShown} timing={SHOW_BUTTONS}>
                            <Pressable ref={places.ref('stop')} accessibilityLabel={t('focus.stop')} accessibilityRole="button" style={focusStyles.button} onPress={handleStop}>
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
    buttons: {
        flexDirection: 'row',
        gap: 16
    }
});
