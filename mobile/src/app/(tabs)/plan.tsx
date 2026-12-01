import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { startWork, validateMissionFields, type MissionValidationError } from '@/session/plan';
import { planDraftStore } from '@/session/state';
import { colors, fonts } from '@/theme';

/** Turn what the user typed into a HH:MM time. Each digit comes in from the right, like on a kitchen timer. */
function toTimeInput(text: string): string {
    const digits = text.replace(/\D/g, '').slice(-4).padStart(4, '0');
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** Draw the Plan screen: the mission, the time to focus, and the button that starts the work. */
export default function PlanScreen() {
    const t = useT();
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
                    <View style={styles.card}>
                        <View style={styles.group}>
                            <Text style={styles.heading}>{t('mission.heading')}</Text>
                            <TextInput
                                accessibilityLabel={t('mission.label')}
                                maxLength={50}
                                placeholder={t('mission.label')}
                                placeholderTextColor={colors.text}
                                style={[styles.input, error?.field === 'mission' && styles.inputInvalid]}
                                value={mission}
                                onChangeText={(value) => { planDraftStore.update({ mission: value }); setError(null); }}
                            />
                            {error?.field === 'mission' && <Text style={styles.error}>{error.message}</Text>}
                        </View>
                        <View style={styles.group}>
                            <Text style={styles.heading}>{t('mission.timeHeading')}</Text>
                            <TextInput
                                accessibilityLabel={t('mission.timeLabel')}
                                keyboardType="number-pad"
                                selection={{ start: targetTime.length, end: targetTime.length }}
                                style={[styles.input, styles.timeInput, error?.field === 'targetTime' && styles.inputInvalid]}
                                value={targetTime}
                                onChangeText={(value) => { planDraftStore.update({ targetTime: toTimeInput(value) }); setError(null); }}
                            />
                            {error?.field === 'targetTime' && <Text style={[styles.error, styles.centered]}>{error.message}</Text>}
                        </View>
                        <Button label={t('mission.start')} onPress={handleStartWork} />
                    </View>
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
    card: {
        gap: 32,
        padding: 24,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    group: {
        gap: 16
    },
    heading: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 26,
        lineHeight: 32,
        textAlign: 'center'
    },
    input: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20
    },
    timeInput: {
        alignSelf: 'center',
        minWidth: 140,
        textAlign: 'center'
    },
    inputInvalid: {
        borderColor: colors.cta
    },
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    centered: {
        textAlign: 'center'
    }
});
