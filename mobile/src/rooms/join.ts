import { t } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { createStore } from '@/lib/store';
import { showMessage } from '@/message';
import { postJoinRoom } from './api';
import { openRoom } from './navigation';

/** The token of a room link that the user came with. It waits for the user to be signed in. Null when there is none. */
export const pendingJoinStore = createStore<{ token: string | null }>({ token: null });

/** Remember the token of a room link, until the user is signed in and joins. */
export function setPendingJoin(token: string): void {
    pendingJoinStore.set({ token });
}

/** Join the room of the pending link, and open it. A link that does not work tells the user so. */
export async function joinPendingRoom(): Promise<void> {
    const { token } = pendingJoinStore.get();
    if (token === null) return;
    pendingJoinStore.set({ token: null });
    try {
        const result = await postJoinRoom(token);
        if (result.success) openRoom(result.room.id);
        else if (result.status === 400 || result.status === 404) showMessage(t('rooms.invalidLink'));
        else throw new Error(result.error);
    } catch (error) {
        if (errorStatus(error) === 401) return;
        console.error('Could not join the room:', error);
        showMessage(t('rooms.joinFailed'));
    }
}
