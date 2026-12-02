import * as Clipboard from 'expo-clipboard';
import { t } from '@/i18n/i18n';
import { confirmAction } from '@/confirm';
import { errorStatus } from '@/lib/errors';
import { createStore } from '@/lib/store';
import { showMessage } from '@/message';
import type { RoomMenuAction, RoomMenuHooks, RoomMenuRoom } from '@/types/rooms';
import { deleteRoom, fetchRoomLink, patchRoomMembership, postLeaveRoom, postRefreshRoomLink } from './api';
import { ROOM_ACTION_ERRORS } from './copy';
import { buildRoomLink } from './links';

/** The room menu action that is running. Null when none is. Only one runs at a time, for every menu. */
export const roomMenuStore = createStore<{ busyAction: RoomMenuAction | null }>({ busyAction: null });

/** Ask the user to confirm an action that is hard to undo. Return true at once for the actions that need no question. */
function isConfirmed(action: RoomMenuAction): Promise<boolean> {
    if (action === 'refresh-link') {
        return confirmAction({
            message: t('rooms.refreshConfirm'), details: [t('rooms.refreshConfirmDetail')], confirmLabel: t('rooms.refreshLink')
        });
    }
    if (action === 'delete-room') {
        return confirmAction({
            message: t('rooms.deleteConfirm'),
            details: [t('rooms.deleteConfirmHistory'), t('rooms.deleteConfirmSessions')],
            confirmLabel: t('rooms.deleteRoom')
        });
    }
    if (action === 'leave-room') {
        return confirmAction({
            message: t('rooms.leaveConfirm'), details: [t('rooms.leaveConfirmDetail')], confirmLabel: t('rooms.leaveRoom')
        });
    }
    return Promise.resolve(true);
}

/** Run one room menu action for either menu. The hooks say how each screen reacts. */
export async function runRoomMenuAction(action: RoomMenuAction, room: RoomMenuRoom, hooks: RoomMenuHooks): Promise<void> {
    if (roomMenuStore.get().busyAction !== null) return;
    if (!await isConfirmed(action)) return;
    const previousShowMissions = room.show_missions;
    if (action === 'toggle-missions') hooks.setShowMissions(room.id, !previousShowMissions);
    roomMenuStore.set({ busyAction: action });
    let roomRemoved = false;
    try {
        if (action === 'toggle-missions') {
            const result = await patchRoomMembership(room.id, !previousShowMissions);
            if (!result.success) throw new Error(result.error);
            hooks.setShowMissions(room.id, result.show_missions);
        } else if (action === 'copy-link') {
            const result = await fetchRoomLink(room.id);
            if (!result.success) throw new Error(result.error);
            await Clipboard.setStringAsync(buildRoomLink(result.link_token));
            showMessage(t('rooms.linkCopied'), { isSuccess: true });
        } else if (action === 'refresh-link') {
            const result = await postRefreshRoomLink(room.id);
            if (!result.success) throw new Error(result.error);
            showMessage(t('rooms.linkRefreshed'), { isSuccess: true });
        } else if (action === 'delete-room') {
            const result = await deleteRoom(room.id);
            if (result.status === 409) {
                showMessage(t('rooms.deleteBusy'));
                return;
            }
            if (!result.success) throw new Error(result.error);
            roomRemoved = true;
        } else {
            const result = await postLeaveRoom(room.id);
            if (!result.success) throw new Error(result.error);
            roomRemoved = true;
        }
    } catch (error) {
        if (action === 'toggle-missions') hooks.setShowMissions(room.id, previousShowMissions);
        if (errorStatus(error) === 401) return;
        console.error(`Room action "${action}" failed:`, error);
        showMessage(t(ROOM_ACTION_ERRORS[action]));
    } finally {
        roomMenuStore.set({ busyAction: null });
        if (roomRemoved) await hooks.onRemoved();
    }
}
