import { createStore } from '@/lib/store';
import type { RankingEntry, RoomSummary } from '@/types/rooms';
import type { ActiveSession, SessionSubmission } from '@/types/session';

interface SessionState {
    active: ActiveSession;
    /** True while the Finish flow runs. */
    isFinishing: boolean;
    /** The finished session that is not confirmed by the server yet. */
    pendingSubmission: SessionSubmission | null;
}

/** An empty session: no mission, no time. */
export function createEmptyActiveSession(): ActiveSession {
    return {
        currentMission: '',
        targetTimeSeconds: 0,
        actualTimeSeconds: 0,
        completionStatus: 'partial',
        percentageCompleted: 0,
        isTimerRunning: false,
        startTimestamp: '',
        pauseStartTimestamp: '',
        pausedTimeSeconds: 0
    };
}

export const sessionStore = createStore<SessionState>({
    active: createEmptyActiveSession(),
    isFinishing: false,
    pendingSubmission: null
});

/** Merge a patch into the active session. */
export function updateActiveSession(patch: Partial<ActiveSession>): void {
    sessionStore.update({ active: { ...sessionStore.get().active, ...patch } });
}

/** What the Plan screen fields hold. They survive a visit to another screen. */
export const planDraftStore = createStore<{ mission: string; targetTime: string }>({
    mission: '',
    targetTime: '00:00'
});

/** What the Finish button is doing. The screen turns each value into text. */
export type FinishLabel = 'Finish' | 'Saving…' | 'Retrying…' | 'Try again';

interface ReviewState {
    /** The message under the Review buttons. */
    saveMessage: string;
    /** The state of the Finish button. */
    finishLabel: FinishLabel;
    /** The totals of the room, when the session being reviewed is a room session. Null until they are known. */
    roomSummary: RoomSummary | null;
    /** The ranking of the room, and when it came from the server. Without that time, the running sessions are not counted on. */
    roomRanking: { entries: RankingEntry[]; receivedAt: number | undefined } | null;
}

export const reviewStore = createStore<ReviewState>({ saveMessage: '', finishLabel: 'Finish', roomSummary: null, roomRanking: null });
