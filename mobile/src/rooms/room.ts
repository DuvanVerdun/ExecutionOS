import { AppState } from 'react-native';
import { ROOM_POLL_INTERVAL_MS } from '@/config';
import type { HistoryFailure, RoomMenuHooks } from '@/types/rooms';
import { fetchRoomSessions, fetchRoomSnapshot } from './api';
import { goBackFromRoom } from './navigation';
import { roomSnapshotCache, roomStore, type RoomView } from './state';

/** Grows with every load and every screen exit, so older results can be ignored. */
let loadGeneration = 0;

let historyGeneration = 0;

let pollTimer: ReturnType<typeof setInterval> | null = null;

/** Show one Room surface: loading, ready, error, or unavailable. */
function showRoomView(view: RoomView): void {
    roomStore.update({ view });
}

/** Remember which part of the room history failed, so its Retry button knows what to load. */
function showRoomHistoryFailure(kind: HistoryFailure): void {
    roomStore.update({ historyFailure: kind });
}

/** Load the first page of the room history. */
async function loadRoomHistory(): Promise<void> {
    const roomId = roomStore.get().roomId;
    if (roomId === null) return;
    const generation = ++historyGeneration;
    roomStore.update({ isLoadingMore: false, historyFailure: null });

    try {
        const result = await fetchRoomSessions(roomId);
        if (generation !== historyGeneration) return;
        if (result.status === 404) {
            showUnavailableRoom();
            return;
        }
        if (!result.success) throw new Error(result.error);
        roomStore.update({
            sessions: result.sessions,
            dailySummaries: result.daily_summaries,
            nextCursor: result.next_cursor,
            historyLoaded: true
        });
    } catch (error) {
        if (generation !== historyGeneration) return;
        console.error('Room history loading error:', error);
        showRoomHistoryFailure('first');
    }
}

/** Load and append the next page of the room history. */
export async function loadMoreRoomSessions(): Promise<void> {
    const state = roomStore.get();
    const roomId = state.roomId;
    if (roomId === null) return;
    if (state.isLoading || state.isLoadingMore || state.historyFailure || !state.nextCursor) return;
    const generation = historyGeneration;
    roomStore.update({ isLoadingMore: true });

    try {
        const result = await fetchRoomSessions(roomId, state.nextCursor);
        if (generation !== historyGeneration) return;
        if (!result.success) throw new Error(result.error);
        const current = roomStore.get();
        roomStore.update({
            sessions: [...current.sessions, ...result.sessions],
            dailySummaries: { ...current.dailySummaries, ...result.daily_summaries },
            nextCursor: result.next_cursor
        });
    } catch (error) {
        if (generation !== historyGeneration) return;
        console.error('Room history pagination error:', error);
        showRoomHistoryFailure('more');
    } finally {
        if (generation === historyGeneration) roomStore.update({ isLoadingMore: false });
    }
}

/** Retry the failed history request. */
export async function handleRoomHistoryRetry(): Promise<void> {
    const state = roomStore.get();
    if (state.isLoadingMore) return;
    if (state.historyFailure === 'first') {
        await loadRoomHistory();
        return;
    }
    roomStore.update({ historyFailure: null });
    await loadMoreRoomSessions();
}

/** Show a new mission on a session of the room history. The server has already saved it, and no total depends on it. */
export function setRoomSessionMission(sessionId: number, mission: string): void {
    roomStore.update({
        sessions: roomStore.get().sessions.map(/** Change the mission of the matching session. */ (session) => (
            session.id === sessionId ? { ...session, mission } : session
        ))
    });
}

/** Load the room snapshot, and the history when it is needed. A silent load keeps what is on screen, and shows an error only when there is no room yet. */
export async function loadRoom(
    { silent = false, reloadHistory = false, surfaceErrors = !silent }: { silent?: boolean; reloadHistory?: boolean; surfaceErrors?: boolean } = {}
): Promise<void> {
    const roomId = roomStore.get().roomId;
    if (roomId === null) return;
    const generation = ++loadGeneration;
    roomStore.update({ isLoading: true });
    if (!silent) showRoomView('loading');

    try {
        const result = await fetchRoomSnapshot(roomId);
        if (generation !== loadGeneration) return;
        if (result.status === 404) {
            showUnavailableRoom();
            return;
        }
        if (!result.success) throw new Error(result.error);
        const previousTotal = roomStore.get().snapshot?.summary.total_sessions;
        const snapshot = { room: result.room, summary: result.summary, ranking: result.ranking, received_at: Date.now() };
        roomStore.update({ snapshot });
        roomSnapshotCache.set(roomId, snapshot);
        showRoomView('ready');
        const totalChanged = previousTotal !== undefined && previousTotal !== result.summary.total_sessions;
        if (reloadHistory || !roomStore.get().historyLoaded || totalChanged) await loadRoomHistory();
    } catch (error) {
        if (generation !== loadGeneration) return;
        console.error('Room loading error:', error);
        if (surfaceErrors || !roomStore.get().snapshot) showRoomView('error');
    } finally {
        if (generation === loadGeneration) roomStore.update({ isLoading: false });
    }
}

/** Refresh the room on a timer, skipping a phone that is in the background and overlapping requests. */
export async function pollRoom(): Promise<void> {
    if (AppState.currentState !== 'active' || roomStore.get().isLoading) return;
    await loadRoom({ silent: true });
}

/** Start polling the room every 15 seconds. */
export function startRoomPolling(): void {
    stopRoomPolling();
    pollTimer = setInterval(() => { void pollRoom(); }, ROOM_POLL_INTERVAL_MS);
}

/** Stop polling the room. */
function stopRoomPolling(): void {
    clearInterval(pollTimer ?? undefined);
    pollTimer = null;
}

/** Forget the previous room and prepare a clean Room screen. */
function resetRoomState(roomId: number): void {
    stopRoomPolling();
    loadGeneration += 1;
    historyGeneration += 1;
    roomStore.update({
        roomId,
        snapshot: null,
        sessions: [],
        dailySummaries: {},
        nextCursor: null,
        historyLoaded: false,
        historyFailure: null,
        isLoading: false,
        isLoadingMore: false
    });
    showRoomView('loading');
}

/** Stop everything the Room screen started. */
export function leaveRoomScreen(): void {
    stopRoomPolling();
    loadGeneration += 1;
    historyGeneration += 1;
    roomStore.update({ isLoading: false });
}

/** Prepare the Room screen of a room and load it. A room that was seen before shows at once, and refreshes in place. */
export async function enterRoomScreen(roomId: number): Promise<void> {
    resetRoomState(roomId);
    const cached = roomSnapshotCache.get(roomId);
    if (cached) {
        roomStore.update({ snapshot: cached });
        showRoomView('ready');
    }
    startRoomPolling();
    await loadRoom({ silent: Boolean(cached), reloadHistory: Boolean(cached), surfaceErrors: true });
}

/** Show the "This room isn't available" state. */
export function showUnavailableRoom(): void {
    stopRoomPolling();
    showRoomView('unavailable');
}

/** Forget the rooms that were loaded. Used when the user signs out. */
export function resetRoomData(): void {
    leaveRoomScreen();
    roomSnapshotCache.clear();
}

/** What the Room screen tells the room menu. */
export const roomMenuHooks: RoomMenuHooks = {
    /** Change the show-missions setting of the open room. */
    setShowMissions(_roomId, value) {
        const snapshot = roomStore.get().snapshot;
        if (!snapshot) return;
        const updated = { ...snapshot, room: { ...snapshot.room, show_missions: value } };
        roomStore.update({ snapshot: updated });
        roomSnapshotCache.set(updated.room.id, updated);
    },
    /** Go back after the room is left or deleted. */
    async onRemoved() {
        goBackFromRoom();
    }
};
