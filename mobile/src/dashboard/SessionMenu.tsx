import { useState } from 'react';
import { Alert } from 'react-native';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { MoreIcon } from '@/components/icons';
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

    /** Delete the session, then refresh the Dashboard. */
    async function handleDelete(): Promise<void> {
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

    /** Ask before deleting. */
    function confirmDelete(): void {
        Alert.alert(t('session.deleteConfirm'), undefined, [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('session.delete'), style: 'destructive', onPress: () => { void handleDelete(); } }
        ]);
    }

    return (
        <>
            <DropdownMenu icon={<MoreIcon color={colors.text} />} label="session.openMenu">
                {(close) => (
                    <>
                        <MenuItem label={t('session.edit')} onPress={() => { close(); setIsEditing(true); }} />
                        <MenuItem label={t('session.delete')} tone="danger" onPress={() => { close(); confirmDelete(); }} />
                    </>
                )}
            </DropdownMenu>
            {isEditing && <EditMissionModal mission={session.mission} sessionId={session.id} onClose={() => { setIsEditing(false); }} />}
        </>
    );
}
