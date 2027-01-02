import { router } from 'expo-router';
import { fakeFirebase, FakeFirebaseError, writes } from '../../test/firebase';
import { setSignedIn, setSignedOut } from '@/auth/state';
import { messageStore } from '@/message';
import { continueFromStreakCelebration, streakCelebrationStore } from '@/streak/celebration';
import { handleContinueWork, handleFinishWork, handleMissionChange, type FinishOutcome } from './review';
import { planDraftStore, reviewStore, sessionStore, updateActiveSession } from './state';
import { loadActiveSession, sessionQueue } from './storage';
import { resetSessionState } from './timer';

/** Run the finish flow to its end, moving the fake clock past the two-second minimum. */
async function finish(): Promise<FinishOutcome> {
    const flow = handleFinishWork();
    await jest.advanceTimersByTimeAsync(5000);
    return flow;
}

beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    setSignedIn('u1');
    updateActiveSession({ currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 });
});

afterEach(() => {
    resetSessionState();
    jest.useRealTimers();
});

describe('finishing a session', () => {
    it('saves it and clears the work', async () => {
        planDraftStore.set({ mission: 'Write', targetTime: '00:10', isOwnTime: true, category: 'shallow' });
        expect(await finish()).toBe('saved');
        expect(writes).toHaveLength(1);
        expect(sessionStore.get().active.currentMission).toBe('');
        expect(planDraftStore.get().mission).toBe('');
        expect(await sessionQueue.load('u1')).toEqual([]);
    });

    it('saves the category, and writes none for a session without one', async () => {
        updateActiveSession({ category: 'shallow' });
        await finish();
        expect(writes[0]?.data).toHaveProperty('category', 'shallow');

        updateActiveSession({ currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 });
        await finish();
        expect(writes[1]?.data).not.toHaveProperty('category');
    });

    it('saves the mission and the times that were on screen, under the ID of the submission', async () => {
        await finish();
        expect(writes[0]?.kind).toBe('set');
        expect(writes[0]?.path).toMatch(/^users\/u1\/sessions\/[\w-]{36}$/);
        expect(writes[0]?.data).toMatchObject({ mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 });
    });

    it('keeps the session in the queue of the phone when the network fails', async () => {
        fakeFirebase.failWrites(new Error('offline'));
        expect(await finish()).toBe('queued');
        expect(await sessionQueue.load('u1')).toHaveLength(1);
    });

    it('keeps the work when the database rejects it', async () => {
        fakeFirebase.failWrites(new FakeFirebaseError('permission-denied'));
        expect(await finish()).toBe('failed');
        expect(reviewStore.get()).toMatchObject({ finishLabel: 'Finish', saveMessage: expect.stringMatching(/server rejected/) });
        expect(await sessionQueue.load('u1')).toEqual([]);
        expect(sessionStore.get().pendingSubmission).toBeNull();
        expect(sessionStore.get().active.currentMission).toBe('Write');
    });

    it('treats a full quota as a temporary failure, not a rejection', async () => {
        fakeFirebase.failWrites(new FakeFirebaseError('resource-exhausted'));
        expect(await finish()).toBe('queued');
    });

    it('asks to sign in when there is no account', async () => {
        setSignedOut();
        expect(await handleFinishWork()).toBe('failed');
        expect(reviewStore.get().saveMessage).toBe('Please sign in before saving this session.');
        expect(writes).toEqual([]);
    });

    it('ignores a second press while the first is still saving', async () => {
        const first = handleFinishWork();
        const second = handleFinishWork();
        await jest.advanceTimersByTimeAsync(5000);
        expect(await Promise.all([first, second])).toEqual(['saved', 'failed']);
        expect(writes).toHaveLength(1);
    });
});

describe('finishing the first session of the day', () => {
    /** Save sessions on each of the three days before today. */
    function workedTheLastThreeDays(): void {
        for (const daysAgo of [1, 2, 3]) {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);
            fakeFirebase.addSession('u1', `before-${daysAgo}`, { date: date.toISOString() });
        }
    }

    it('sets the celebration, and shows the Dashboard when the user continues', async () => {
        workedTheLastThreeDays();
        await finish();
        expect(streakCelebrationStore.get().celebration).toMatchObject({ from: 3, to: 4 });
        expect(messageStore.get().text).toBe('');
        continueFromStreakCelebration();
        expect(router.dismissTo).toHaveBeenCalledWith('/dashboard');
        expect(messageStore.get().text).not.toBe('');
    });

    it('does not celebrate when it was not the first session of the day', async () => {
        workedTheLastThreeDays();
        fakeFirebase.addSession('u1', 'earlier-today', { date: new Date().toISOString() });
        await finish();
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });

    it('does not celebrate a session that was only saved on the phone', async () => {
        workedTheLastThreeDays();
        fakeFirebase.failWrites(new Error('offline'));
        await finish();
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });
});

describe('continuing work from Review', () => {
    it('runs the timer again', () => {
        updateActiveSession({ startTimestamp: new Date().toISOString(), pauseStartTimestamp: new Date().toISOString() });
        reviewStore.update({ saveMessage: 'old message' });
        expect(handleContinueWork()).toBe(true);
        expect(reviewStore.get().saveMessage).toBe('');
        expect(sessionStore.get().active.isTimerRunning).toBe(true);
    });

    it('does nothing while a submission is waiting for the server', () => {
        sessionStore.update({ pendingSubmission: { submissionId: 'p', date: 'd', mission: 'm', targetTimeSeconds: 1, actualTimeSeconds: 1 } });
        expect(handleContinueWork()).toBe(false);
        expect(sessionStore.get().active.isTimerRunning).toBe(false);
    });
});

describe('changing the mission on Review', () => {
    it('keeps the new mission, also after the app closes', async () => {
        updateActiveSession({ startTimestamp: new Date().toISOString(), pauseStartTimestamp: new Date().toISOString() });
        reviewStore.update({ saveMessage: 'old message' });
        handleMissionChange('  Read  ');
        expect(sessionStore.get().active.currentMission).toBe('Read');
        expect(reviewStore.get().saveMessage).toBe('');
        updateActiveSession({ currentMission: '' });
        await loadActiveSession();
        expect(sessionStore.get().active).toMatchObject({ currentMission: 'Read', actualTimeSeconds: 300 });
    });

    it('keeps the old mission and says why when the new one is empty', () => {
        handleMissionChange('   ');
        expect(sessionStore.get().active.currentMission).toBe('Write');
        expect(reviewStore.get().saveMessage).toBe('Enter your mission.');
    });
});
