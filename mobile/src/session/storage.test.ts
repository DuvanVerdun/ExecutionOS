import AsyncStorage from '@react-native-async-storage/async-storage';
import { authStore, setSignedIn } from '@/auth/state';
import type { SessionSubmission, StoredActiveSession } from '@/types/session';
import { sessionStore, updateActiveSession } from './state';
import { clearActiveSession, loadActiveSession, saveActiveSession, sessionQueue, takeNextReviewDesign } from './storage';

/** Make a submission with the given ID. */
function submission(submissionId: string): SessionSubmission {
    return { submissionId, date: '2026-11-09T12:00:00.000Z', mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 };
}

/** Return the IDs that wait in the queue of an account. */
async function queuedIds(userId: string): Promise<string[]> {
    return (await sessionQueue.load(userId)).map(/** Read the ID of a submission. */ (item) => item.submissionId);
}

describe('sessionQueue', () => {
    it('starts empty', async () => {
        expect(await sessionQueue.load('u1')).toEqual([]);
    });

    it('keeps submissions in the order they were added, also when they are added at once', async () => {
        await Promise.all([sessionQueue.add('u1', submission('a')), sessionQueue.add('u1', submission('b'))]);
        expect(await queuedIds('u1')).toEqual(['a', 'b']);
    });

    it('ignores a submission that is already queued', async () => {
        await sessionQueue.add('u1', submission('a'));
        await sessionQueue.add('u1', submission('a'));
        expect(await queuedIds('u1')).toEqual(['a']);
    });

    it('keeps one queue for each account', async () => {
        await sessionQueue.add('u1', submission('a'));
        await sessionQueue.add('u2', submission('b'));
        expect(await queuedIds('u1')).toEqual(['a']);
        expect(await queuedIds('u2')).toEqual(['b']);
    });

    it('removes only the confirmed submission', async () => {
        await sessionQueue.add('u1', submission('a'));
        await sessionQueue.add('u1', submission('b'));
        await sessionQueue.remove('u1', 'a');
        expect(await queuedIds('u1')).toEqual(['b']);
    });

    it('refuses a 16th submission, and goes on working after it', async () => {
        for (let index = 0; index < 15; index += 1) await sessionQueue.add('u1', submission(`s${index}`));
        await expect(sessionQueue.add('u1', submission('one-too-many'))).rejects.toThrow('Session queue is full');
        await sessionQueue.remove('u1', 's0');
        expect(await queuedIds('u1')).toHaveLength(14);
    });

    it('refuses saved data that is not a list', async () => {
        await AsyncStorage.setItem(sessionQueue.storageKey('u1'), '{"not":"a list"}');
        await expect(sessionQueue.load('u1')).rejects.toThrow('Invalid saved session queue');
    });
});

describe('the active session on the phone', () => {
    it('is not restored when nothing was saved', async () => {
        expect(await loadActiveSession()).toBe(false);
    });

    it('saves and restores a paused session with its progress', async () => {
        setSignedIn('u1');
        updateActiveSession({
            currentMission: 'Write', category: 'shallow', targetTimeSeconds: 600, actualTimeSeconds: 120, pausedTimeSeconds: 30,
            startTimestamp: '2026-11-09T12:00:00.000Z', pauseStartTimestamp: '2026-11-09T12:02:30.000Z'
        });
        await saveActiveSession(sessionStore.get().active);
        updateActiveSession({ currentMission: '', category: undefined, actualTimeSeconds: 0 });

        expect(await loadActiveSession()).toBe(true);
        expect(sessionStore.get().active).toMatchObject({
            currentMission: 'Write', category: 'shallow', targetTimeSeconds: 600, actualTimeSeconds: 120, percentageCompleted: 20,
            completionStatus: 'partial', pauseStartTimestamp: '2026-11-09T12:02:30.000Z'
        });
    });

    it('keeps the Review design of the session, and gives the ring to one saved without it', async () => {
        setSignedIn('u1');
        updateActiveSession({ targetTimeSeconds: 600, startTimestamp: '2026-11-09T12:00:00.000Z', pauseStartTimestamp: 'x', reviewDesign: 'sheet' });
        await saveActiveSession(sessionStore.get().active);
        updateActiveSession({ reviewDesign: 'ring' });
        await loadActiveSession();
        expect(sessionStore.get().active.reviewDesign).toBe('sheet');

        const older = JSON.parse(await AsyncStorage.getItem('executionOS_activeSession') ?? '') as StoredActiveSession;
        delete older.reviewDesign;
        await AsyncStorage.setItem('executionOS_activeSession', JSON.stringify(older));
        await loadActiveSession();
        expect(sessionStore.get().active.reviewDesign).toBe('ring');
    });

    it('works out when a running session stopped, if the app closed while it ran', async () => {
        setSignedIn('u1');
        updateActiveSession({
            currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 100, pausedTimeSeconds: 20,
            startTimestamp: '2026-11-09T12:00:00.000Z', pauseStartTimestamp: ''
        });
        await saveActiveSession(sessionStore.get().active);
        await loadActiveSession();
        expect(sessionStore.get().active.pauseStartTimestamp).toBe('2026-11-09T12:02:00.000Z');
    });

    it('does not restore a session saved for another account', async () => {
        setSignedIn('u1');
        updateActiveSession({ currentMission: 'Mine', targetTimeSeconds: 60, startTimestamp: '2026-11-09T12:00:00.000Z' });
        await saveActiveSession(sessionStore.get().active);
        authStore.update({ userId: 'u2' });
        expect(await loadActiveSession()).toBe(false);
    });

    it('restores the submission that still waits for the server', async () => {
        setSignedIn('u1');
        sessionStore.update({ pendingSubmission: submission('p') });
        updateActiveSession({ targetTimeSeconds: 60, startTimestamp: '2026-11-09T12:00:00.000Z', pauseStartTimestamp: '2026-11-09T12:01:00.000Z' });
        await saveActiveSession(sessionStore.get().active);
        sessionStore.update({ pendingSubmission: null });
        await loadActiveSession();
        expect(sessionStore.get().pendingSubmission?.submissionId).toBe('p');
    });

    it('forgets the saved session when cleared', async () => {
        updateActiveSession({ targetTimeSeconds: 60, startTimestamp: '2026-11-09T12:00:00.000Z' });
        await saveActiveSession(sessionStore.get().active);
        await clearActiveSession();
        expect(await loadActiveSession()).toBe(false);
    });
});

describe('takeNextReviewDesign', () => {
    it('takes turns between the two designs, starting with the ring', async () => {
        expect([await takeNextReviewDesign(), await takeNextReviewDesign(), await takeNextReviewDesign()]).toEqual(['ring', 'sheet', 'ring']);
    });
});
