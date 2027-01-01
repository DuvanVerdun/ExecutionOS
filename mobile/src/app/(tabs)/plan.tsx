import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useBarSpace } from '@/components/bars';
import { MissionCard } from '@/components/MissionCard';
import { ScreenFrame } from '@/components/ScreenFrame';
import { useStore } from '@/lib/store';
import { startWork, validateMissionFields, type MissionValidationError } from '@/session/plan';
import { planDraftStore } from '@/session/state';

/** Draw the Plan screen: the mission, the time to focus, and the button that starts the work. */
export default function PlanScreen() {
    const router = useRouter();
    const space = useBarSpace();
    const { mission, targetTime } = useStore(planDraftStore);
    const [error, setError] = useState<MissionValidationError | null>(null);

    /** Validate the plan, start the timer and open Focus. */
    function handleStartWork(): void {
        const validationError = validateMissionFields(mission, targetTime);
        setError(validationError);
        if (validationError) return;
        startWork(mission, targetTime);
        router.push('/focus');
    }

    return (
        <ScreenFrame tab="plan">
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView contentContainerStyle={[styles.content, { paddingTop: space.top + 16, paddingBottom: space.bottom + 16 }]} keyboardShouldPersistTaps="handled">
                    <MissionCard
                        error={error}
                        mission={mission}
                        targetTime={targetTime}
                        onMissionChange={(value) => { planDraftStore.update({ mission: value }); setError(null); }}
                        onStart={handleStartWork}
                        onTargetTimeChange={(value) => { planDraftStore.update({ targetTime: value }); setError(null); }}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenFrame>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 16
    }
});
