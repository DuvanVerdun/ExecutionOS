import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { CloseIcon } from '@/components/icons';
import { useT } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { patchSessionMission } from '@/session/api';
import { getMissionError } from '@/session/plan';
import { colors, fonts } from '@/theme';
import { setSessionMission } from './dashboard';

interface EditMissionModalProps {
    sessionId: number;
    /** The mission that the session has now. */
    mission: string;
    onClose: () => void;
}

/** Draw the window that changes the mission of a saved session. It sits high on the screen, so the keyboard never covers it, and a touch on Save works while the keyboard is open. */
export function EditMissionModal({ sessionId, mission, onClose }: EditMissionModalProps) {
    const t = useT();
    const [value, setValue] = useState(mission);
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    /** Check the mission, save it, and close the window. */
    async function handleSave(): Promise<void> {
        if (isSaving) return;
        const problem = getMissionError(value);
        if (problem) {
            setError(problem);
            return;
        }
        const newMission = value.trim();
        if (newMission === mission) {
            onClose();
            return;
        }
        setIsSaving(true);
        try {
            const result = await patchSessionMission(sessionId, newMission);
            if (!result.success) {
                setError(t('session.editFailed'));
                return;
            }
            setSessionMission(sessionId, result.mission);
            onClose();
        } catch (caught) {
            if (errorStatus(caught) === 401) return;
            console.error('Could not change the mission:', caught);
            setError(t('common.serverUnreachable'));
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <Modal animationType="fade" statusBarTranslucent transparent visible onRequestClose={() => { if (!isSaving) onClose(); }}>
            <ScrollView contentContainerStyle={styles.overlayContent} keyboardShouldPersistTaps="handled" style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{t('session.edit')}</Text>
                        <Pressable
                            accessibilityLabel={t('session.editClose')}
                            accessibilityRole="button"
                            disabled={isSaving}
                            style={styles.close}
                            onPress={onClose}
                        >
                            <CloseIcon color={colors.text} />
                        </Pressable>
                    </View>
                    <AuthField
                        autoComplete="off" error={error} label={t('session.missionLabel')} maxLength={50} value={value}
                        onChangeText={(text) => { setValue(text); setError(''); }}
                    />
                    <Button disabled={isSaving} label={isSaving ? t('common.saving') : t('common.save')} onPress={() => { void handleSave(); }} />
                </View>
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(11, 11, 11, 0.7)'
    },
    overlayContent: {
        padding: 16,
        paddingTop: 96
    },
    card: {
        gap: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 26
    },
    close: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 20,
        backgroundColor: colors.surfaceSelected
    }
});
