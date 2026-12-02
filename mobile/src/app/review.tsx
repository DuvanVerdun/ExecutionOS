import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressRing } from '@/components/ProgressRing';
import { Button } from '@/components/Button';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { useT } from '@/i18n/i18n';
import { formatDurationHoursMinutesSeconds } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { streakCelebrationStore } from '@/streak/celebration';
import { handleContinueWork, handleFinishWork, showFinishMessage } from '@/session/review';
import { reviewStore, sessionStore, type FinishLabel } from '@/session/state';
import type { ActiveSession } from '@/types/session';
import { colors, fonts } from '@/theme';

const RING_SIZE = 72;

/** Draw the Review screen: what the session came to, and the buttons that continue it or finish it. */
export default function ReviewScreen() {
    const t = useT();
    const router = useRouter();
    const { active: currentActive, isFinishing, pendingSubmission } = useStore(sessionStore);
    const [savingActive, setSavingActive] = useState<ActiveSession | null>(null);
    const active = savingActive ?? currentActive;
    const { saveMessage, finishLabel } = useStore(reviewStore);
    const finishTexts: Record<FinishLabel, string> = {
        'Finish': t('review.finish'),
        'Saving…': t('review.saving'),
        'Retrying…': t('review.retrying'),
        'Try again': t('review.tryAgain')
    };
    const isTargetReached = active.percentageCompleted >= 100;
    useBlockBackButton();

    /** Put the work back on the timer and open Focus. */
    function handleContinue(): void {
        if (!handleContinueWork()) return;
        router.replace('/focus');
    }

    /** Save the session. Then celebrate the streak if it grew, and otherwise open the Dashboard. The card keeps the numbers of the session while the saved work is cleared. */
    async function handleFinish(): Promise<void> {
        setSavingActive(currentActive);
        const outcome = await handleFinishWork();
        if (outcome === 'failed') {
            setSavingActive(null);
            return;
        }
        if (streakCelebrationStore.get().celebration !== null) {
            router.replace('/streak');
            return;
        }
        router.dismissTo('/dashboard');
        showFinishMessage(outcome);
    }

    return (
        <SafeAreaView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.mission}>{active.currentMission}</Text>
                        <Text style={styles.target}>{t('review.target', { time: formatDurationHoursMinutesSeconds(active.targetTimeSeconds) })}</Text>
                    </View>
                    <View style={styles.tiles}>
                        <View style={styles.tile}>
                            <Text style={styles.tileLabel}>{active.completionStatus === 'completed' ? t('review.completed') : t('review.partial')}</Text>
                            <ProgressRing
                                size={RING_SIZE}
                                thickness={RING_SIZE * 0.1}
                                percentage={active.percentageCompleted}
                                beforeTargetColor={colors.cta}
                                afterTargetColor={colors.reward}
                            >
                                <Text style={styles.percentage}>{`${active.percentageCompleted}%`}</Text>
                            </ProgressRing>
                        </View>
                        <View style={styles.tile}>
                            <Text style={styles.tileLabel}>{t('review.focused')}</Text>
                            <Text style={styles.focusedTime}>{formatDurationHoursMinutesSeconds(active.actualTimeSeconds)}</Text>
                        </View>
                    </View>
                    <View style={styles.buttons}>
                        <View style={styles.button}>
                            <Button
                                disabled={isFinishing || pendingSubmission !== null}
                                label={t('review.continue')}
                                tone={isTargetReached ? 'quiet' : 'outline'}
                                onPress={handleContinue}
                            />
                        </View>
                        <View style={styles.button}>
                            <Button disabled={isFinishing} label={finishTexts[finishLabel]} tone="reward" onPress={() => { void handleFinish(); }} />
                        </View>
                    </View>
                    {saveMessage !== '' && <Text style={styles.saveMessage}>{saveMessage}</Text>}
                </View>
            </ScrollView>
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
    mission: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 24,
        lineHeight: 30,
        textAlign: 'center'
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
        justifyContent: 'center',
        gap: 12,
        minHeight: 140,
        padding: 12,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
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
