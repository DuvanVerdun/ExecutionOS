import { fakeFirebase } from '../../test/firebase';
import { setSignedIn } from '@/auth/state';
import { continueFromStreakCelebration, loadStreakCelebration, showStreakCelebration, streakCelebrationStore } from './celebration';

/** Save a session at noon on a day of November 2026. */
function workedOn(day: number, id = `day-${day}`): void {
    fakeFirebase.addSession('u1', id, { date: new Date(2026, 10, day, 12, 0).toISOString() });
}

beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 10, 15, 12, 0) });
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    setSignedIn('u1');
});

afterEach(() => {
    jest.useRealTimers();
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

describe('leaving the streak screen', () => {
    it('runs what the caller gave, only once', () => {
        const onContinue = jest.fn();
        showStreakCelebration({ from: 19, to: 20, week: [] }, onContinue);
        continueFromStreakCelebration();
        continueFromStreakCelebration();
        expect(onContinue).toHaveBeenCalledTimes(1);
        expect(streakCelebrationStore.get().celebration).toBeNull();
    });
});
