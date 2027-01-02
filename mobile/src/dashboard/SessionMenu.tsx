import { useContext, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MENU_GAP, MenuButton, MenuItem, MenuPanel } from '@/components/DropdownMenu';
import { MoreIcon } from '@/components/icons';
import { confirmAction } from '@/confirm';
import { useT } from '@/i18n/i18n';
import { showMessage } from '@/message';
import { deleteSession } from '@/session/api';
import { colors } from '@/theme';
import { EditMissionModal } from './EditMissionModal';
import { OpenSessionMenuContext } from './openMenu';

/** The width that the menu can take. Without it, the menu would be as narrow as its button. */
const MENU_ROOM = 280;

/** The empty space that the history keeps after its last session, so the menu of that session opens above the navigation bar. */
export const SESSION_MENU_SPACE = 120;

interface SessionMenuProps {
    sessionId: string;
    /** The mission that the session has now. */
    mission: string;
    /** Show the new mission on the card, after it is saved. */
    onMissionChanged: (sessionId: string, mission: string) => void;
    /** Update the data that shows the session, after it is deleted. */
    reload: (deletedSessionId: string) => Promise<void>;
}

/**
 * Draw the button of a session in a history, and its menu with Edit Mission and Delete Session.
 *
 * The menu is part of the content, so it scrolls with its session and goes under the header and the navigation bar.
 */
export function SessionMenu({ sessionId, mission, onMissionChanged, reload }: SessionMenuProps) {
    const t = useT();
    const menu = useContext(OpenSessionMenuContext);
    const [isEditing, setIsEditing] = useState(false);
    const isShown = menu.sessionId === sessionId;
    const isOpen = isShown && !menu.isLeaving;

    /** Ask before deleting. Then delete the session, and update the data that shows it. */
    async function handleDelete(): Promise<void> {
        if (!await confirmAction({ message: t('session.deleteConfirm'), confirmLabel: t('session.delete') })) return;
        try {
            await deleteSession(sessionId);
            await reload(sessionId);
        } catch (error) {
            console.error('Could not delete the session:', error);
            showMessage(t('session.deleteFailed'));
        }
    }

    return (
        <>
            <View onTouchEnd={(event) => { event.stopPropagation(); }}>
                <MenuButton icon={<MoreIcon color={colors.text} />} isOpen={isOpen} label={t('session.openMenu')} onPress={() => { menu.setOpenId(isOpen ? null : sessionId); }} />
                {isShown && (
                    <View pointerEvents="box-none" style={styles.menu}>
                        <MenuPanel isSolid isLeaving={menu.isLeaving}>
                            <MenuItem label={t('session.edit')} onPress={() => { menu.setOpenId(null); setIsEditing(true); }} />
                            <MenuItem label={t('session.delete')} tone="danger" onPress={() => { menu.setOpenId(null); void handleDelete(); }} />
                        </MenuPanel>
                    </View>
                )}
            </View>
            {isEditing && <EditMissionModal mission={mission} sessionId={sessionId} onSaved={(newMission) => { onMissionChanged(sessionId, newMission); }} onClose={() => { setIsEditing(false); }} />}
        </>
    );
}

const styles = StyleSheet.create({
    menu: {
        position: 'absolute',
        top: '100%',
        right: 0,
        alignItems: 'flex-end',
        width: MENU_ROOM,
        paddingTop: MENU_GAP
    }
});
