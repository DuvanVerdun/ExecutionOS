import { useState } from 'react';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { FormModal } from '@/components/FormModal';
import { useT } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { patchSessionMission } from '@/session/api';
import { getMissionError } from '@/session/plan';

interface EditMissionModalProps {
    sessionId: number;
    /** The mission that the session has now. */
    mission: string;
    /** Show the new mission, after the server saved it. */
    onSaved: (mission: string) => void;
    onClose: () => void;
}

/** Draw the window that changes the mission of a saved session. */
export function EditMissionModal({ sessionId, mission, onSaved, onClose }: EditMissionModalProps) {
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
            onSaved(result.mission);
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
        <FormModal closeLabel={t('session.editClose')} isBusy={isSaving} title={t('session.edit')} onClose={onClose}>
            <AuthField
                autoComplete="off" error={error} label={t('session.missionLabel')} maxLength={50} value={value}
                onChangeText={(text) => { setValue(text); setError(''); }}
            />
            <Button disabled={isSaving} label={isSaving ? t('common.saving') : t('common.save')} onPress={() => { void handleSave(); }} />
        </FormModal>
    );
}
