import AsyncStorage from '@react-native-async-storage/async-storage';
import { authStore } from '@/auth/state';
import type { ActiveSession, ReviewDesign, SessionSubmission, StoredActiveSession } from '@/types/session';
import { sessionStore, updateActiveSession } from './state';

const ACTIVE_SESSION_STORAGE_KEY = 'executionOS_activeSession';
const REVIEW_DESIGN_STORAGE_KEY = 'executionOS_lastReviewDesign';

/** The queue works one change at a time, so two changes never overwrite each other. */
let queueChain: Promise<unknown> = Promise.resolve();

/** Run a queue change after the ones that came before it. */
function inQueueOrder<T>(change: () => Promise<T>): Promise<T> {
    const result = queueChain.then(change);
    queueChain = result.catch(/** A failed change must not block the next one. */ () => undefined);
    return result;
}

export const sessionQueue = {
    cap: 15,
    /** Return the account-specific queue key. */
    storageKey(userId: string): string {
        return `executionOS_sessionQueue:${userId}`;
    },
    /** Read the account's queued submissions. Only this app writes the queue, so its items are trusted. */
    async load(userId: string): Promise<SessionSubmission[]> {
        const stored = await AsyncStorage.getItem(this.storageKey(userId));
        const items: unknown = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(items)) throw new Error('Invalid saved session queue');
        return items as SessionSubmission[];
    },
    /** Queue a submission. */
    add(userId: string, item: SessionSubmission): Promise<void> {
        return inQueueOrder(async () => {
            const items = await this.load(userId);
            if (items.some(/** Match an already queued submission by its ID. */ (saved) => saved.submissionId === item.submissionId)) return;
            if (items.length >= this.cap) throw new Error('Session queue is full');
            await AsyncStorage.setItem(this.storageKey(userId), JSON.stringify([...items, item]));
        });
    },
    /** Remove a confirmed submission. */
    remove(userId: string, submissionId: string): Promise<void> {
        return inQueueOrder(async () => {
            const items = (await this.load(userId)).filter(/** Retain submissions other than the confirmed one. */ (item) => item.submissionId !== submissionId);
            await AsyncStorage.setItem(this.storageKey(userId), JSON.stringify(items));
        });
    }
};

/** Persist active session state and its pending submission. A failed save is logged: the session goes on. */
export async function saveActiveSession(session: ActiveSession): Promise<void> {
    const activeSession: StoredActiveSession = {
        mission: session.currentMission,
        category: session.category,
        targetTimeSeconds: session.targetTimeSeconds,
        actualTimeSeconds: session.actualTimeSeconds,
        startTimestamp: session.startTimestamp,
        pauseStartTimestamp: session.pauseStartTimestamp,
        pausedTimeSeconds: session.pausedTimeSeconds,
        reviewDesign: session.reviewDesign,
        userId: authStore.get().userId,
        pendingSubmission: sessionStore.get().pendingSubmission
    };
    try {
        await AsyncStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(activeSession));
    } catch (error) {
        console.error('Could not persist the active session:', error);
    }
}

/** Restore an eligible active session in a paused state. Only this app writes it, so its shape is trusted. */
export async function loadActiveSession(): Promise<boolean> {
    const stored = await AsyncStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!stored) return false;
    const activeSession = JSON.parse(stored) as StoredActiveSession;
    if (activeSession.userId != null && activeSession.userId !== authStore.get().userId) return false;
    sessionStore.update({ pendingSubmission: activeSession.pendingSubmission ?? null });
    const { actualTimeSeconds, targetTimeSeconds } = activeSession;
    updateActiveSession({
        currentMission: activeSession.mission,
        category: activeSession.category,
        targetTimeSeconds,
        actualTimeSeconds,
        startTimestamp: activeSession.startTimestamp,
        pauseStartTimestamp: activeSession.pauseStartTimestamp,
        pausedTimeSeconds: activeSession.pausedTimeSeconds,
        reviewDesign: activeSession.reviewDesign ?? 'ring',
        percentageCompleted: Math.floor(actualTimeSeconds / targetTimeSeconds * 100),
        completionStatus: actualTimeSeconds >= targetTimeSeconds ? 'completed' : 'partial'
    });
    if (!activeSession.pauseStartTimestamp) {
        const startTime = new Date(activeSession.startTimestamp).getTime();
        const lastActiveTime = startTime + (actualTimeSeconds + activeSession.pausedTimeSeconds) * 1000;
        updateActiveSession({ pauseStartTimestamp: new Date(lastActiveTime).toISOString() });
        await saveActiveSession(sessionStore.get().active);
    }
    return true;
}

/** Remove the persisted active session. */
export async function clearActiveSession(): Promise<void> {
    try {
        await AsyncStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } catch (error) {
        console.error('Could not clear the saved active session:', error);
    }
}

/** Return the Review design that the last session did not have, and remember it as the last one. Without storage, it is always the ring. */
export async function takeNextReviewDesign(): Promise<ReviewDesign> {
    try {
        const next = await AsyncStorage.getItem(REVIEW_DESIGN_STORAGE_KEY) === 'ring' ? 'sheet' : 'ring';
        await AsyncStorage.setItem(REVIEW_DESIGN_STORAGE_KEY, next);
        return next;
    } catch (error) {
        console.error('Could not read or save the last Review design:', error);
        return 'ring';
    }
}
