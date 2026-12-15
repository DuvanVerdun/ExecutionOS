import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressRing } from '@/components/ProgressRing';
import { Button } from '@/components/Button';
import { ReviewMission } from '@/components/ReviewMission';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { useT } from '@/i18n/i18n';
import { formatDurationHoursMinutesSeconds } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { handleRoomContinue, handleRoomFinish } from '@/rooms/room-session';
import { roomSessionStore } from '@/rooms/room-session-state';
import { RoomRanking } from '@/rooms/RoomRanking';
import { RoomSummaryCards } from '@/rooms/RoomSummaryCards';
import { streakCelebrationStore } from '@/streak/celebration';
import { handleContinueWork, handleFinishWork, handleMissionChange, showFinishMessage } from '@/session/review';
import { reviewStore, sessionStore, type FinishLabel } from '@/session/state';
import type { DisplaySession } from '@/types/session';
import { colors, fonts } from '@/theme';

const RING_SIZE = 72;

/** What the Review screen shows of a session that is being saved, kept while the saved work is cleared. */
interface SavingView {
    session: DisplaySession;
    isRoom: boolean;
    roomName: string;
}

/** Draw the card that reviews the session: its mission, the time worked, and the Continue and Finish buttons. The button that moves the session forward is filled: Continue until the target is reached, then Finish. */
function ReviewCard({ session, onContinue, onFinish, isLocked, isSaving }: {
    session: DisplaySession;
    onContinue: () => void;
    onFinish: () => void;
    /** The session cannot change: it is being saved, or a save waits for the server. */
    isLocked: boolean;
    isSaving: boolean;
}) {
    const t = useT();
    const { saveMessage, finishLabel } = useStore(reviewStore);
    const finishTexts: Record<FinishLabel, string> = {
        'Finish': t('review.finish'),
        'Saving…': t('review.saving'),
        'Retrying…': t('review.retrying'),
        'Try again': t('review.tryAgain')
    };
    const isTargetReached = session.percentageCompleted >= 100;

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <ReviewMission isDisabled={isLocked} mission={session.currentMission} onChange={handleMissionChange} />
                <Text style={styles.target}>{t('review.target', { time: formatDurationHoursMinutesSeconds(session.targetTimeSeconds) })}</Text>
            </View>
            <View style={styles.tiles}>
                <View style={styles.tile}>
                    <Text style={styles.tileLabel}>{session.completionStatus === 'completed' ? t('review.completed') : t('review.partial')}</Text>
                    <View style={styles.tileValue}>
                        <ProgressRing
                            size={RING_SIZE}
                            thickness={RING_SIZE * 0.1}
                            percentage={session.percentageCompleted}
                            beforeTargetColor={colors.cta}
                            afterTargetColor={colors.reward}
                        >
                            <Text style={styles.percentage}>{`${session.percentageCompleted}%`}</Text>
                        </ProgressRing>
                    </View>
                </View>
                <View style={styles.tile}>
                    <Text style={styles.tileLabel}>{t('review.focused')}</Text>
                    <View style={styles.tileValue}>
                        <Text style={styles.focusedTime}>{formatDurationHoursMinutesSeconds(session.actualTimeSeconds)}</Text>
                    </View>
                </View>
            </View>
            <View style={styles.buttons}>
                <View style={styles.button}>
                    <Button disabled={isLocked} label={t('review.continue')} tone={isTargetReached ? 'quiet' : 'cta'} onPress={onContinue} />
                </View>
                <View style={styles.button}>
                    <Button disabled={isSaving} label={finishTexts[finishLabel]} tone={isTargetReached ? 'reward' : 'rewardOutline'} onPress={onFinish} />
                </View>
            </View>
            {saveMessage !== '' && <Text style={styles.saveMessage}>{saveMessage}</Text>}
        </View>
    );
}

/** Draw the Review screen: what the session came to, and the buttons that continue it or finish it. A room session also shows the room. */
export default function ReviewScreen() {
    const router = useRouter();
    const { active: personal, isFinishing, pendingSubmission } = useStore(sessionStore);
    const room = useStore(roomSessionStore);
    const { roomSummary, roomRanking } = useStore(reviewStore);
    const [saving, setSaving] = useState<SavingView | null>(null);
    const session = saving?.session ?? (room.active ? room.display : personal);
    const roomName = saving?.roomName ?? room.roomName;
    const isSaving = isFinishing || room.isBusy;
    const isRoomReview = saving?.isRoom ?? room.active;
    useBlockBackButton();

    useEffect(() => {
        if (room.active && !room.isPaused) router.replace('/focus');
    }, [room.active, room.isPaused, router]);

    /** Put the work back on the timer and open Focus. */
    function handleContinue(): void {
        if (room.active) {
            void handleRoomContinue();
            return;
        }
        if (!handleContinueWork()) return;
        router.replace('/focus');
    }

    /** Save the session. Then celebrate the streak if it grew, and otherwise open the Dashboard. The card keeps the numbers of the session while the saved work is cleared. */
    async function handleFinish(): Promise<void> {
        setSaving({ session, isRoom: room.active, roomName });
        if (room.active) {
            await handleRoomFinish();
            setSaving(null);
            return;
        }
        const outcome = await handleFinishWork();
        if (outcome === 'failed') {
            setSaving(null);
            return;
        }
        if (streakCelebrationStore.get().celebration !== null) {
            router.replace('/streak');
            return;
        }
        router.dismissTo('/dashboard');
        showFinishMessage(outcome);
    }

    const card = (
        <ReviewCard
            isLocked={isSaving || pendingSubmission !== null}
            isSaving={isSaving}
            session={session}
            onContinue={handleContinue}
            onFinish={() => { void handleFinish(); }}
        />
    );

    return (
        <SafeAreaView style={styles.screen}>
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView contentContainerStyle={styles.content}>
                    {isRoomReview ? (
                        <View style={styles.room}>
                            <Text style={styles.roomName}>{roomName}</Text>
                            <RoomSummaryCards summary={roomSummary} />
                            {card}
                            <RoomRanking ranking={roomRanking?.entries ?? []} receivedAt={roomRanking?.receivedAt} />
                        </View>
                    ) : card}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.page
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 16
    },
    room: {
        gap: 16
    },
    roomName: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24,
        textAlign: 'center'
    },
    card: {
        gap: 24,
        padding: 24,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    header: {
        alignItems: 'center',
        gap: 8
    },
    target: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        textAlign: 'center'
    },
    tiles: {
        flexDirection: 'row',
        gap: 12
    },
    tile: {
        flex: 1,
        alignItems: 'center',
        gap: 12,
        minHeight: 140,
        padding: 12,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    tileValue: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    tileLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    percentage: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 16
    },
    focusedTime: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 26,
        textAlign: 'center'
    },
    buttons: {
        flexDirection: 'row',
        gap: 12
    },
    button: {
        flex: 1
    },
    saveMessage: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
        textAlign: 'center'
    }
});
