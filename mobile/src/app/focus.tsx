import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PauseIcon, PlayIcon, StopIcon } from '@/components/icons';
import { ProgressRing } from '@/components/ProgressRing';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { useT } from '@/i18n/i18n';
import { formatDuration } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { handleRoomAppActive, handleRoomPauseResume, handleRoomStop } from '@/rooms/room-session';
import { roomSessionStore } from '@/rooms/room-session-state';
import { sessionStore } from '@/session/state';
import { catchUpTimer, pauseSession, resumeSession, stopSession } from '@/session/timer';
import { colors, fonts } from '@/theme';

const RING_THICKNESS_RATIO = 0.05;

/** Draw the Focus screen: the ring with the mission and the running time, and the buttons that pause and stop. A room session also shows the name of its room. */
export default function FocusScreen() {
    const t = useT();
    const router = useRouter();
    const { width, height } = useWindowDimensions();
    const personal = useStore(sessionStore).active;
    const room = useStore(roomSessionStore);
    const { currentMission, targetTimeSeconds, actualTimeSeconds, percentageCompleted } = room.active ? room.display : personal;
    const isTimerRunning = room.active ? !room.isPaused : personal.isTimerRunning;
    const [runningWhenStopped, setRunningWhenStopped] = useState<boolean | null>(null);
    const ringSize = Math.min(width - 32, height * 0.7, 480);
    const showsRunning = runningWhenStopped ?? isTimerRunning;
    useBlockBackButton();

    useEffect(() => {
        const subscription = AppState.addEventListener('change', /** Bring the timer up to date when the app comes back. */ (state) => {
            if (state !== 'active') return;
            if (roomSessionStore.get().active) handleRoomAppActive();
            else catchUpTimer();
        });
        return () => { subscription.remove(); };
    }, []);

    /** Pause the session, or resume it. */
    function handlePauseResume(): void {
        if (room.active) void handleRoomPauseResume();
        else if (isTimerRunning) pauseSession();
        else resumeSession();
    }

    /** Stop the session and open Review. The pause button stays as it was until the screen leaves. */
    function handleStop(): void {
        setRunningWhenStopped(isTimerRunning);
        if (room.active) {
            void handleRoomStop();
            return;
        }
        stopSession();
        router.replace('/review');
    }

    return (
        <SafeAreaView style={styles.screen}>
            <ProgressRing
                size={ringSize}
                thickness={ringSize * RING_THICKNESS_RATIO}
                percentage={percentageCompleted}
                beforeTargetColor={colors.white}
                afterTargetColor={colors.reward}
            >
                <View style={[styles.inside, { width: ringSize * 0.66 }]}>
                    <View style={styles.top}>
                        {room.active && <Text numberOfLines={1} style={styles.roomName}>{room.roomName}</Text>}
                        <Text numberOfLines={3} style={styles.mission} textBreakStrategy="balanced">{currentMission}</Text>
                        <Text style={styles.target}>{t('review.target', { time: formatDuration(targetTimeSeconds) })}</Text>
                    </View>
                    <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.time, { fontSize: ringSize * 0.2 }]}>
                        {formatDuration(actualTimeSeconds)}
                    </Text>
                    <View style={styles.buttons}>
                        <Pressable
                            accessibilityLabel={showsRunning ? t('focus.pause') : t('focus.resume')}
                            accessibilityRole="button"
                            disabled={room.isBusy}
                            style={styles.button}
                            onPress={handlePauseResume}
                        >
                            {showsRunning ? <PauseIcon color={colors.text} /> : <PlayIcon color={colors.text} />}
                        </Pressable>
                        <Pressable accessibilityLabel={t('focus.stop')} accessibilityRole="button" disabled={room.isBusy} style={styles.button} onPress={handleStop}>
                            <StopIcon color={colors.text} />
                        </Pressable>
                    </View>
                </View>
            </ProgressRing>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.page
    },
    inside: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    top: {
        alignItems: 'center',
        gap: 4
    },
    roomName: {
        color: colors.reward,
        fontFamily: fonts.semibold,
        fontSize: 16
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 18,
        lineHeight: 24,
        textAlign: 'center'
    },
    target: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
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
