import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCurrentScreenName, screenStore } from '../shared/navigation';
import { authStore } from '../auth/state';
import { fakeFirebase } from '../test/firebase';
import { continueFromStreakCelebration, loadStreakCelebration, showStreakCelebration, streakCelebrationStore } from './celebration';

/** Save a session at noon on a day of November 2026. */
function workedOn(day: number, id = `day-${day}`): void {
    fakeFirebase.addSession('u1', id, { date: new Date(2026, 10, day, 12, 0).toISOString() });
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 15, 12, 0));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
});

afterEach(() => {
    vi.useRealTimers();
});

describe('loading the celebration of a saved session', () => {
    it('celebrates the first session of the day, from the streak before it to the streak now', async () => {
        workedOn(13);
        workedOn(14);
        workedOn(15);
        await expect(loadStreakCelebration()).resolves.toEqual({
            from: 2, to: 3, week: ['neutral', 'neutral', 'neutral', 'neutral', 'work', 'work', 'work']
        });
    });

    it('starts from 0 when the streak began with this session', async () => {
        workedOn(15);
        await expect(loadStreakCelebration()).resolves.toMatchObject({ from: 0, to: 1 });
    });

    it('does not celebrate a second session of the day', async () => {
        workedOn(15, 'first');
        workedOn(15, 'second');
        await expect(loadStreakCelebration()).resolves.toBeNull();
    });

    it('does not celebrate while today still counts as not worked', async () => {
        fakeFirebase.addSession('u1', 'empty', { date: new Date(2026, 10, 15, 12, 0).toISOString(), actual: 0 });
        await expect(loadStreakCelebration()).resolves.toBeNull();
    });

    it('does not celebrate when the database cannot be read', async () => {
        fakeFirebase.failNextRead(new Error('offline'));
        await expect(loadStreakCelebration()).resolves.toBeNull();
    });
});

describe('the streak screen', () => {
    it('opens from Review with the celebration, and runs what the caller gave when the user continues', () => {
        screenStore.set({ screen: 'review' });
        const onContinue = vi.fn();
        showStreakCelebration({ from: 19, to: 20, week: [] }, 'review', onContinue);
        expect(getCurrentScreenName()).toBe('streak');
        expect(streakCelebrationStore.get().celebration).toMatchObject({ from: 19, to: 20 });
        continueFromStreakCelebration();
        expect(onContinue).toHaveBeenCalledOnce();
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });

    it('picks the words of the button when it opens, from the pledges that fit the streak', () => {
        screenStore.set({ screen: 'review' });
        vi.spyOn(Math, 'random').mockReturnValue(0);
        showStreakCelebration({ from: 20, to: 21, week: [] }, 'review', vi.fn());
        expect(streakCelebrationStore.get().celebration?.pledge.say(22)).toBe('Day 22 is mine!');
    });

    it('continues only once, however many times the button is pressed', () => {
        screenStore.set({ screen: 'review' });
        const onContinue = vi.fn();
        showStreakCelebration({ from: 0, to: 1, week: [] }, 'review', onContinue);
        continueFromStreakCelebration();
        continueFromStreakCelebration();
        expect(onContinue).toHaveBeenCalledOnce();
    });

    it('does nothing when there is no celebration', () => {
        expect(() => { continueFromStreakCelebration(); }).not.toThrow();
    });
});
