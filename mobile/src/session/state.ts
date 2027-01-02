import { createStore } from '@/lib/store';
import type { ActiveSession, SessionCategory, SessionSubmission } from '@/types/session';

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
        pausedTimeSeconds: 0,
        reviewDesign: 'ring'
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

export interface PlanDraft {
    mission: string;
    /** The focus time as HH:MM. */
    targetTime: string;
    /** True when the user typed the time, instead of choosing one of the buttons. */
    isOwnTime: boolean;
    category: SessionCategory;
}

/** The Plan screen before the user fills it in. Work is deep and takes an hour unless the user says otherwise. */
export const EMPTY_PLAN: PlanDraft = { mission: '', targetTime: '01:00', isOwnTime: false, category: 'deep' };

/** What the Plan screen fields hold. They survive a visit to another screen. */
export const planDraftStore = createStore<PlanDraft>(EMPTY_PLAN);

/** What the Finish button is doing. The screen turns each value into text. */
export type FinishLabel = 'Finish' | 'Saving…' | 'Retrying…' | 'Try again';

interface ReviewState {
    /** The message under the Review buttons. */
    saveMessage: string;
    /** The state of the Finish button. */
    finishLabel: FinishLabel;
}

export const reviewStore = createStore<ReviewState>({ saveMessage: '', finishLabel: 'Finish' });
