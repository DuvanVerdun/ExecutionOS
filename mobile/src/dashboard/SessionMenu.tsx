import { useState } from 'react';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { MoreIcon } from '@/components/icons';
import { confirmAction } from '@/confirm';
import { useT } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { showMessage } from '@/message';
import { deleteSession } from '@/session/api';
import { colors } from '@/theme';
import type { HistorySession } from '@/types/session';
import { refreshDashboard } from './dashboard';
import { EditMissionModal } from './EditMissionModal';

/** Draw the button of a session in the history, and its menu with Edit Mission and Delete Session. */
export function SessionMenu({ session }: { session: HistorySession }) {
    const t = useT();
    const [isEditing, setIsEditing] = useState(false);

    /** Ask before deleting. Then delete the session, and refresh the Dashboard. */
    async function handleDelete(): Promise<void> {
        if (!await confirmAction({ message: t('session.deleteConfirm'), confirmLabel: t('session.delete') })) return;
        try {
            const result = await deleteSession(session.id);
            if (!result.success) throw new Error('Deletion failed');
            await refreshDashboard(session.id);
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
            {isEditing && <EditMissionModal mission={session.mission} sessionId={session.id} onClose={() => { setIsEditing(false); }} />}
        </>
    );
}
