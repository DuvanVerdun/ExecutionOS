import { useState } from 'react';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { MoreIcon } from '@/components/icons';
import { confirmAction } from '@/confirm';
import { useT } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { showMessage } from '@/message';
import { deleteSession } from '@/session/api';
import { colors } from '@/theme';
import { EditMissionModal } from './EditMissionModal';

interface SessionMenuProps {
    sessionId: number;
    /** The mission that the session has now. */
    mission: string;
    /** Show the new mission on the card, after the server saved it. */
    onMissionChanged: (sessionId: number, mission: string) => void;
    /** Update the data that shows the session, after it is deleted. */
    reload: (deletedSessionId: number) => Promise<void>;
}

/** Draw the button of a session in a history, and its menu with Edit Mission and Delete Session. */
export function SessionMenu({ sessionId, mission, onMissionChanged, reload }: SessionMenuProps) {
    const t = useT();
    const [isEditing, setIsEditing] = useState(false);

    /** Ask before deleting. Then delete the session, and update the data that shows it. */
    async function handleDelete(): Promise<void> {
        if (!await confirmAction({ message: t('session.deleteConfirm'), confirmLabel: t('session.delete') })) return;
        try {
            const result = await deleteSession(sessionId);
            if (!result.success) throw new Error('Deletion failed');
            await reload(sessionId);
        } catch (error) {
            if (errorStatus(error) === 401) return;
            console.error('Could not delete the session:', error);
            showMessage(t('session.deleteFailed'));
        }
    }

    return (
        <>
            <DropdownMenu icon={<MoreIcon color={colors.text} />} label="session.openMenu">
                {(close) => (
                    <>
                        <MenuItem label={t('session.edit')} onPress={() => { close(); setIsEditing(true); }} />
                        <MenuItem label={t('session.delete')} tone="danger" onPress={() => { close(); void handleDelete(); }} />
                    </>
                )}
            </DropdownMenu>
            {isEditing && <EditMissionModal mission={mission} sessionId={sessionId} onSaved={(newMission) => { onMissionChanged(sessionId, newMission); }} onClose={() => { setIsEditing(false); }} />}
        </>
    );
}
