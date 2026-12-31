import { deleteDoc, doc, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { authStore } from '../auth/state';
import { REQUEST_TIMEOUT_MS } from '../config';
import { database } from '../firebase';
import { withTimeout } from '../lib/timing';
import type { SessionSubmission } from '../types/session';
import { sessionsPath } from './records';

/** Return the document of a session of an account. */
function sessionDocument(userId: string, sessionId: string) {
    return doc(database, sessionsPath(userId), sessionId);
}

/** Return the signed-in account, or fail when there is none. */
function requireUserId(): string {
    const { userId } = authStore.get();
    if (userId === null) throw new Error('Nobody is signed in');
    return userId;
}

/** Save a finished session for its owner and wait for the server to accept it. The submission id names the document, so a retry never saves it twice. */
export async function postSession(submission: SessionSubmission, userId: string): Promise<void> {
    if (userId !== authStore.get().userId) throw new Error('Session account changed');
    await withTimeout(setDoc(sessionDocument(userId, submission.submissionId), {
        date: Timestamp.fromDate(new Date(submission.date)),
        mission: submission.mission,
        targetTimeSeconds: submission.targetTimeSeconds,
        actualTimeSeconds: submission.actualTimeSeconds
    }), REQUEST_TIMEOUT_MS);
}

/** Change the mission of an owned session. The times of the session never change. */
export async function patchSessionMission(sessionId: string, mission: string): Promise<void> {
    await withTimeout(updateDoc(sessionDocument(requireUserId(), sessionId), { mission }), REQUEST_TIMEOUT_MS);
}

/** Delete an owned session. */
export async function deleteSession(sessionId: string): Promise<void> {
    await withTimeout(deleteDoc(sessionDocument(requireUserId(), sessionId)), REQUEST_TIMEOUT_MS);
}
