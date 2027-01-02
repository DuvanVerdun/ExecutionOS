import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useBarSpace } from '@/header/bars';
import { MissionCard } from '@/session/MissionCard';
import { ScreenFrame } from '@/header/ScreenFrame';
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen';
import { useStore } from '@/lib/store';
import { startWork, validateMissionFields, type MissionValidationError } from '@/session/plan';
import { planDraftStore } from '@/session/state';

/** Draw the Plan screen: the mission, the time to focus, and the button that starts the work. */
export default function PlanScreen() {
    const router = useRouter();
    const space = useBarSpace();
    const spaceBelow = useKeyboardOpen() ? 0 : space.bottom;
    const { mission, targetTime, category } = useStore(planDraftStore);
    const [error, setError] = useState<MissionValidationError | null>(null);

    /** Validate the plan, start the timer and open Focus. */
    function handleStartWork(): void {
        const validationError = validateMissionFields(mission, targetTime);
        setError(validationError);
        if (validationError) return;
        startWork(mission, targetTime, category);
        router.push('/session');
    }

    return (
        <ScreenFrame tab="plan">
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView contentContainerStyle={[styles.content, { paddingTop: space.top + 16, paddingBottom: spaceBelow + 16 }]} keyboardShouldPersistTaps="handled">
                    <MissionCard
                        category={category}
                        error={error}
                        mission={mission}
                        targetTime={targetTime}
                        onCategoryChange={(value) => { planDraftStore.update({ category: value }); }}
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
