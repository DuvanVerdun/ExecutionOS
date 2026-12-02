import { createStore } from '@/lib/store';
import type { HistoryFailure, RoomCard, RoomHistorySession, RoomSnapshot } from '@/types/rooms';
import type { DailySummary, HistoryCursor } from '@/types/session';

/** What the Rooms screen shows: loading cards, the room cards, the empty state, or an error. */
export type RoomsSurface = 'loading' | 'rooms' | 'empty' | 'error';

interface RoomsState {
    rooms: RoomCard[];
    surface: RoomsSurface;
    hasLoaded: boolean;
    isLoading: boolean;
}

/** What the Room screen shows: loading placeholders, the room, an error, or the unavailable message. */
export type RoomView = 'loading' | 'ready' | 'error' | 'unavailable';

interface RoomState {
    roomId: number | null;
    view: RoomView;
    snapshot: RoomSnapshot | null;
    sessions: RoomHistorySession[];
    dailySummaries: Record<string, DailySummary>;
    nextCursor: HistoryCursor | null;
    historyLoaded: boolean;
    historyFailure: HistoryFailure | null;
    isLoading: boolean;
    isLoadingMore: boolean;
}

export const roomsStore = createStore<RoomsState>({ rooms: [], surface: 'loading', hasLoaded: false, isLoading: false });

export const roomStore = createStore<RoomState>({
    roomId: null,
    view: 'loading',
    snapshot: null,
    sessions: [],
    dailySummaries: {},
    nextCursor: null,
    historyLoaded: false,
    historyFailure: null,
    isLoading: false,
    isLoadingMore: false
});

/** The last snapshot of each room. A room that opens again shows it at once, while the server refreshes it. */
export const roomSnapshotCache = new Map<number, RoomSnapshot>();
