import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { floatingMessageStore } from '../shared/floating-message';
import { screenStore } from '../shared/navigation';
import { continueFromStreakCelebration, streakCelebrationStore } from '../streak/celebration';
import { fakeFirebase, FakeFirebaseError, writes } from '../test/firebase';
import { handleContinueWork, handleFinishWork, handleMissionChange } from './review';
import { planDraftStore, sessionStore, updateActiveSession } from './state';
import { loadActiveSession, sessionQueue } from './storage';
import { focusStore, reviewStore } from './ui-state';

/** Run the finish flow to its end, moving the fake clock past the two-second minimum. */
async function finish(): Promise<void> {
    const flow = handleFinishWork();
    await vi.advanceTimersByTimeAsync(5000);
    await flow;
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
    screenStore.set({ screen: 'review' });
    updateActiveSession({ currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 });
});

afterEach(() => {
    vi.useRealTimers();
});

describe('finishing a session', () => {
    it('saves it, clears the work and shows the Dashboard', async () => {
        fakeFirebase.addSession('u1', 'earlier-today', { date: new Date().toISOString() });
        await finish();
        expect(writes).toHaveLength(1);
        expect(screenStore.get().screen).toBe('dashboard');
        expect(floatingMessageStore.get().message).toBe('Session saved. Nice work.');
        expect(sessionStore.get().active.currentMission).toBe('');
        expect(planDraftStore.get().mission).toBe('');
        expect(sessionQueue.load('u1')).toEqual([]);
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

    it('keeps the session in the browser queue when the network fails', async () => {
        fakeFirebase.failWrites(new Error('offline'));
        await finish();
        expect(sessionQueue.load('u1')).toHaveLength(1);
        expect(screenStore.get().screen).toBe('dashboard');
        expect(floatingMessageStore.get().message).toMatch(/Saved on this browser/);
    });

    it('keeps the work on Review when the database rejects it', async () => {
        fakeFirebase.failWrites(new FakeFirebaseError('permission-denied'));
        await finish();
        expect(screenStore.get().screen).toBe('review');
        expect(reviewStore.get().saveMessage).toMatch(/server rejected/);
        expect(sessionQueue.load('u1')).toEqual([]);
        expect(sessionStore.get().pendingSubmission).toBeNull();
        expect(sessionStore.get().active.currentMission).toBe('Write');
    });

    it('treats a full quota as a temporary failure, not a rejection', async () => {
        fakeFirebase.failWrites(new FakeFirebaseError('resource-exhausted'));
        await finish();
        expect(sessionQueue.load('u1')).toHaveLength(1);
        expect(screenStore.get().screen).toBe('dashboard');
    });

    it('puts the Finish label back after a rejection', async () => {
        fakeFirebase.failWrites(new FakeFirebaseError('permission-denied'));
        await finish();
        expect(reviewStore.get().finishLabel).toBe('Finish');
    });

    it('asks to sign in when there is no account', async () => {
        authStore.set({ userId: null });
        await handleFinishWork();
        expect(reviewStore.get().saveMessage).toBe('Please sign in before saving this session.');
        expect(writes).toEqual([]);
    });

    it('ignores a second click while the first is still saving', async () => {
        const first = handleFinishWork();
        const second = handleFinishWork();
        await vi.advanceTimersByTimeAsync(5000);
        await Promise.all([first, second]);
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

    it('shows the streak screen between Review and the Dashboard, and the Dashboard when the user continues', async () => {
        workedTheLastThreeDays();
        await finish();
        expect(screenStore.get().screen).toBe('streak');
        expect(streakCelebrationStore.get().celebration).toMatchObject({ from: 3, to: 4 });
        expect(floatingMessageStore.get().message).toBe('');
        continueFromStreakCelebration();
        expect(screenStore.get().screen).toBe('dashboard');
        expect(floatingMessageStore.get().message).toBe('Session saved. Nice work.');
    });

    it('clears the work before the streak screen, so a reload does not bring the session back', async () => {
        workedTheLastThreeDays();
        await finish();
        expect(sessionStore.get().active.currentMission).toBe('');
    });

    it('goes straight to the Dashboard when it was not the first session of the day', async () => {
        workedTheLastThreeDays();
        fakeFirebase.addSession('u1', 'earlier-today', { date: new Date().toISOString() });
        await finish();
        expect(screenStore.get().screen).toBe('dashboard');
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });

    it('goes straight to the Dashboard when the session was only saved on this browser', async () => {
        workedTheLastThreeDays();
        fakeFirebase.failWrites(new Error('offline'));
        await finish();
        expect(screenStore.get().screen).toBe('dashboard');
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });
});

describe('continuing work from Review', () => {
    it('goes back to Focus and runs the timer again', () => {
        screenStore.set({ screen: 'review' });
        updateActiveSession({ startTimestamp: new Date().toISOString(), pauseStartTimestamp: new Date().toISOString() });
        reviewStore.update({ saveMessage: 'old message' });
        handleContinueWork();
        expect(screenStore.get().screen).toBe('focus');
        expect(focusStore.get().pauseLabel).toBe('Pause');
        expect(reviewStore.get().saveMessage).toBe('');
        expect(sessionStore.get().active.isTimerRunning).toBe(true);
        sessionStore.update({ isFinishing: false });
    });

    it('does nothing while a submission is waiting for the server', () => {
        sessionStore.update({ pendingSubmission: { submissionId: 'p', date: 'd', mission: 'm', targetTimeSeconds: 1, actualTimeSeconds: 1 } });
        handleContinueWork();
        expect(screenStore.get().screen).toBe('review');
    });
});

describe('changing the mission on Review', () => {
    it('keeps the new mission, also after a reload', () => {
        updateActiveSession({ startTimestamp: new Date().toISOString(), pauseStartTimestamp: new Date().toISOString() });
        reviewStore.update({ saveMessage: 'old message' });
        handleMissionChange('  Read  ');
        expect(sessionStore.get().active.currentMission).toBe('Read');
        expect(reviewStore.get().saveMessage).toBe('');
        updateActiveSession({ currentMission: '' });
        loadActiveSession();
        expect(sessionStore.get().active).toMatchObject({ currentMission: 'Read', actualTimeSeconds: 300 });
    });

    it('keeps the old mission and says why when the new one is empty', () => {
        handleMissionChange('   ');
        expect(sessionStore.get().active.currentMission).toBe('Write');
        expect(reviewStore.get().saveMessage).toBe('Enter your mission.');
    });
});
