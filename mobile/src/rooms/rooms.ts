import { AppState } from 'react-native';
import { ROOM_POLL_INTERVAL_MS } from '@/config';
import type { RoomCard, RoomMenuHooks } from '@/types/rooms';
import { fetchRooms } from './api';
import { roomsStore } from './state';

/** Grows with every load and every screen exit, so older results can be ignored. */
let loadGeneration = 0;

let pollTimer: ReturnType<typeof setInterval> | null = null;

/** Return the rooms with one room's show-missions setting changed. */
function withShowMissions(rooms: RoomCard[], roomId: number, value: boolean): RoomCard[] {
    return rooms.map(/** Change the matching room. */ (room) => (room.id === roomId ? { ...room, show_missions: value } : room));
}

/** Load the user's rooms. A silent load keeps what is on screen while it runs, and shows no error unless nothing was loaded before. */
export async function loadRooms({ silent = false }: { silent?: boolean } = {}): Promise<void> {
    const generation = ++loadGeneration;
    roomsStore.update({ isLoading: true });
    if (!silent && !roomsStore.get().hasLoaded) roomsStore.update({ surface: 'loading' });
    try {
        const result = await fetchRooms();
        if (generation !== loadGeneration) return;
        if (!result.success) throw new Error(result.error);
        roomsStore.update({ rooms: result.rooms, hasLoaded: true, surface: result.rooms.length > 0 ? 'rooms' : 'empty' });
    } catch (error) {
        if (generation !== loadGeneration) return;
        console.error('Rooms loading error:', error);
        if (!silent || !roomsStore.get().hasLoaded) roomsStore.update({ surface: 'error' });
    } finally {
        if (generation === loadGeneration) roomsStore.update({ isLoading: false });
    }
}

/** Refresh the rooms on a timer, skipping a phone that is in the background and overlapping requests. */
export async function pollRooms(): Promise<void> {
    if (AppState.currentState !== 'active' || roomsStore.get().isLoading) return;
    await loadRooms({ silent: true });
}

/** Stop polling the rooms. */
function stopRoomsPolling(): void {
    clearInterval(pollTimer ?? undefined);
    pollTimer = null;
}

/** Stop everything the Rooms screen started. */
export function leaveRoomsScreen(): void {
    stopRoomsPolling();
    loadGeneration += 1;
    roomsStore.update({ isLoading: false });
}

/** Prepare the Rooms screen when it shows: poll the rooms every 15 seconds, and load them. The rooms of the last visit show while they load. */
export async function enterRoomsScreen(): Promise<void> {
    stopRoomsPolling();
    pollTimer = setInterval(() => { void pollRooms(); }, ROOM_POLL_INTERVAL_MS);
    await loadRooms();
}

/** Reload the rooms after a failed first load. */
export async function retryRooms(): Promise<void> {
    roomsStore.update({ hasLoaded: false });
    await loadRooms();
}

/** Forget the rooms the user had. Used when the user signs out. */
export function resetRoomsData(): void {
    leaveRoomsScreen();
    roomsStore.update({ rooms: [], surface: 'loading', hasLoaded: false });
}

/** What the Rooms screen tells the room menu. */
export const roomsMenuHooks: RoomMenuHooks = {
    /** Change the show-missions setting of a room in the list. */
    setShowMissions(roomId, value) {
        roomsStore.update({ rooms: withShowMissions(roomsStore.get().rooms, roomId, value) });
    },
    /** Reload the rooms after a room is left or deleted. */
    async onRemoved() {
        await loadRooms({ silent: true });
    }
};
