export type CompletionStatus = 'completed' | 'partial';

/** The kind of work of a session, chosen on Plan. Sessions from before version 0.14 have none. */
export type SessionCategory = 'shallow' | 'deep';

/** How the Review screen of a session looks: the ring of Focus with the time inside, or a sheet over it. Sessions take turns. */
export type ReviewDesign = 'ring' | 'sheet';

/** The session being worked on now (Plan, Focus, Review). */
export interface ActiveSession {
    currentMission: string;
    category?: SessionCategory | undefined;
    targetTimeSeconds: number;
    actualTimeSeconds: number;
    completionStatus: CompletionStatus;
    percentageCompleted: number;
    isTimerRunning: boolean;
    /** ISO time, or '' before the session starts. */
    startTimestamp: string;
    /** ISO time, or '' while the timer runs. */
    pauseStartTimestamp: string;
    pausedTimeSeconds: number;
    reviewDesign: ReviewDesign;
}

/** The part of a session that the Focus and Review screens draw. Room sessions use it too. */
export type DisplaySession = Pick<
    ActiveSession,
    'currentMission' | 'targetTimeSeconds' | 'actualTimeSeconds' | 'completionStatus' | 'percentageCompleted'
>;

/** A finished session, exactly as it is sent to the server and kept in the queue. */
export interface SessionSubmission {
    submissionId: string;
    date: string;
    mission: string;
    category?: SessionCategory | undefined;
    targetTimeSeconds: number;
    actualTimeSeconds: number;
}

/** The active session as saved on this phone. */
export interface StoredActiveSession {
    mission: string;
    category?: SessionCategory | undefined;
    targetTimeSeconds: number;
    actualTimeSeconds: number;
    startTimestamp: string;
    pauseStartTimestamp: string;
    pausedTimeSeconds: number;
    /** Missing in a session that was saved before version 0.13. */
    reviewDesign?: ReviewDesign;
    userId: string | null;
    pendingSubmission: SessionSubmission | null;
}

/** A saved session in a history list, with how much of its target it reached. */
export interface HistorySession extends SessionRecord {
    percentageCompleted: number;
}

export interface DailySummary {
    totalSessions: number;
    totalTimeSeconds: number;
    averageCompletionPercentage: number;
}

/** Where the next page of the history starts. */
export interface HistoryCursor {
    date: Date;
    id: string;
}

/** One page of the user's own history. */
export interface HistoryPage {
    sessions: HistorySession[];
    dailySummaries: Record<string, DailySummary>;
    nextCursor: HistoryCursor | null;
}


/** A saved session as the database keeps it. */
export interface SessionRecord {
    id: string;
    date: Date;
    mission: string;
    category?: SessionCategory | undefined;
    targetTimeSeconds: number;
    actualTimeSeconds: number;
}
