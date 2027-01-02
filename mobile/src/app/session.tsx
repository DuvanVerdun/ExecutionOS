import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useBlockBackButton } from '@/hooks/useBlockBackButton';
import { formatDuration } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { getFocusSizes } from '@/session/focus-sizes';
import { FocusLayer } from '@/session/FocusLayer';
import type { SessionPhase } from '@/session/motion';
import { createPlaces } from '@/session/places';
import { handleContinueWork, handleFinishWork, showFinishMessage } from '@/session/review';
import { ReviewLayer } from '@/session/ReviewLayer';
import { SessionMotionProvider } from '@/session/SharedPart';
import { getRememberedPlan } from '@/session/start';
import type { FocusPart } from '@/session/start-flight';
import { StartTransition } from '@/session/StartTransition';
import { sessionStore } from '@/session/state';
import { catchUpTimer, stopSession } from '@/session/timer';
import { streakCelebrationStore } from '@/streak/celebration';
import { colors } from '@/theme';
import type { ActiveSession } from '@/types/session';

/**
 * Draw Focus and Review as one screen with two layers, so what both have can move from one to the other.
 * Only the layer of the current phase can be seen and used. It opens on Focus, unless the route asks for Review.
 * When the route says that the session started on Plan, Focus comes out of it.
 */
export default function SessionScreen() {
    const router = useRouter();
    const { phase: firstPhase, from } = useLocalSearchParams<{ phase?: SessionPhase; from?: 'plan' }>();
    const [phase, setPhase] = useState<SessionPhase>(firstPhase ?? 'focus');
    const { active } = useStore(sessionStore);
    const [savingSession, setSavingSession] = useState<ActiveSession | null>(null);
    const session = savingSession ?? active;
    const clockText = formatDuration(session.actualTimeSeconds);
    const sizes = getFocusSizes(useWindowDimensions(), clockText);
    const [focusPlaces] = useState(() => createPlaces<FocusPart>());
    const plan = from === 'plan' ? getRememberedPlan() : null;
    useBlockBackButton();

    useEffect(() => {
        const subscription = AppState.addEventListener('change', /** Bring the timer up to date when the app comes back. */ (state) => {
            if (state === 'active') catchUpTimer();
        });
        return () => { subscription.remove(); };
    }, []);

    /** Stop the session and show Review. */
    function handleStop(): void {
        stopSession();
        setPhase('review');
    }

    /** Put the work back on the timer and show Focus. */
    function handleContinue(): void {
        if (handleContinueWork()) setPhase('focus');
    }

    /** Save the session. Then celebrate the streak if it grew, and otherwise open the Dashboard. The screen keeps the numbers of the session while the saved work is cleared. */
    async function handleFinish(): Promise<void> {
        setSavingSession(active);
        const outcome = await handleFinishWork();
        if (outcome === 'failed') {
            setSavingSession(null);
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
        <View style={styles.screen}>
            <SessionMotionProvider design={session.reviewDesign} phase={phase}>
                <FocusLayer phase={phase} places={focusPlaces} session={session} sizes={sizes} onStop={handleStop} />
                <ReviewLayer phase={phase} session={session} onContinue={handleContinue} onFinish={() => { void handleFinish(); }} />
            </SessionMotionProvider>
            {plan && phase === 'focus' && (
                <StartTransition clockText={clockText} focusPlaces={focusPlaces} plan={plan} sizes={sizes} onEnd={() => { router.setParams({ from: undefined }); }} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: colors.page
    }
});
