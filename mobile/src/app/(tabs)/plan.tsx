import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { MissionCard } from '@/components/MissionCard';
import { useStore } from '@/lib/store';
import { startWork, validateMissionFields, type MissionValidationError } from '@/session/plan';
import { planDraftStore } from '@/session/state';
import { colors } from '@/theme';

/** Draw the Plan screen: the mission, the time to focus, and the button that starts the work. */
export default function PlanScreen() {
    const router = useRouter();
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
        <SafeAreaView style={styles.screen}>
            <AppHeader />
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
    }
});
