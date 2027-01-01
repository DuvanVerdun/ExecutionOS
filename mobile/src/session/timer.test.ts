import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionStore, updateActiveSession } from './state';
import { catchUpTimer, pauseSession, resetSessionState, resumeSession, startTimer, stopSession } from './timer';

const START = new Date('2026-11-09T12:00:00Z');

/** Start a session of the given target at the fake "now". */
function beginSession(targetTimeSeconds: number): void {
    updateActiveSession({ currentMission: 'Write', targetTimeSeconds, startTimestamp: new Date().toISOString() });
    startTimer();
}

/** Read the number of seconds that Focus shows. */
function shown(): number {
    return sessionStore.get().active.actualTimeSeconds;
}

/** Read the active session as the phone saved it. */
async function saved(): Promise<{ actualTimeSeconds: number; pauseStartTimestamp: string }> {
    const stored = await AsyncStorage.getItem('executionOS_activeSession');
    return JSON.parse(stored ?? '{}') as { actualTimeSeconds: number; pauseStartTimestamp: string };
}

beforeEach(() => {
    jest.useFakeTimers({ now: START });
});

afterEach(() => {
    resetSessionState();
    jest.useRealTimers();
});

describe('the timer', () => {
    it('counts elapsed time from the clock, once a second', () => {
        beginSession(600);
        jest.advanceTimersByTime(5500);
        expect(shown()).toBe(5);
    });

    it('does not depend on how many ticks happened', () => {
        beginSession(600);
        jest.setSystemTime(new Date(START.getTime() + 30_000));
        jest.advanceTimersByTime(1100);
        expect(shown()).toBe(31);
    });

    it('keeps the completion percentage with the elapsed time', () => {
        beginSession(100);
        jest.advanceTimersByTime(25_500);
        expect(sessionStore.get().active.percentageCompleted).toBe(25);
    });

    it('does not count the time spent paused', () => {
        beginSession(600);
        jest.advanceTimersByTime(10_000);
        pauseSession();
        expect(sessionStore.get().active.isTimerRunning).toBe(false);
        jest.advanceTimersByTime(20_000);
        resumeSession();
        expect(sessionStore.get().active.pausedTimeSeconds).toBe(20);
        jest.advanceTimersByTime(5500);
        expect(shown()).toBe(15);
    });

    it('stops ticking after a pause', () => {
        beginSession(600);
        jest.advanceTimersByTime(3000);
        pauseSession();
        jest.advanceTimersByTime(10_000);
        expect(shown()).toBe(3);
    });

    it('marks the session completed when it stops at or past the target', () => {
        beginSession(10);
        jest.advanceTimersByTime(12_000);
        stopSession();
        const { active } = sessionStore.get();
        expect(active.completionStatus).toBe('completed');
        expect(active.isTimerRunning).toBe(false);
        expect(active.pauseStartTimestamp).not.toBe('');
    });

    it('keeps the session partial when it stops before the target', () => {
        beginSession(600);
        jest.advanceTimersByTime(4000);
        stopSession();
        expect(sessionStore.get().active.completionStatus).toBe('partial');
        expect(shown()).toBe(4);
    });

    it('stops and clears everything when reset', () => {
        beginSession(600);
        resetSessionState();
        jest.advanceTimersByTime(5000);
        expect(sessionStore.get().active).toMatchObject({ currentMission: '', targetTimeSeconds: 0, actualTimeSeconds: 0, isTimerRunning: false });
    });
});

describe('the number on screen and the clock', () => {
    it('shows each second as it starts, not up to a second late', () => {
        beginSession(600);
        jest.advanceTimersByTime(1004);
        expect(shown()).toBe(0);
        jest.advanceTimersByTime(2);
        expect(shown()).toBe(1);
    });

    it('changes at the real second even when the pauses had a fractional length', () => {
        beginSession(600);
        jest.advanceTimersByTime(10_400);
        pauseSession();
        jest.advanceTimersByTime(300);
        resumeSession();
        jest.advanceTimersByTime(590);
        expect(shown()).toBe(10);
        jest.advanceTimersByTime(20);
        expect(shown()).toBe(11);
    });

    it('catches up at once when the app was asleep, and keeps counting after that', () => {
        beginSession(600);
        jest.setSystemTime(new Date(START.getTime() + 120_000));
        catchUpTimer();
        expect(shown()).toBe(120);
        jest.advanceTimersByTime(1100);
        expect(shown()).toBe(121);
    });

    it('does nothing when it catches up while paused', () => {
        beginSession(600);
        jest.advanceTimersByTime(3000);
        pauseSession();
        jest.setSystemTime(new Date(Date.now() + 60_000));
        catchUpTimer();
        expect(shown()).toBe(3);
    });

    it('never shows a negative time, for example when the clock moved back', () => {
        beginSession(600);
        jest.setSystemTime(new Date(START.getTime() - 5000));
        catchUpTimer();
        expect(shown()).toBe(0);
    });
});

describe('saving and resuming', () => {
    it('saves the running session on the phone on every tick', async () => {
        beginSession(600);
        jest.advanceTimersByTime(2500);
        expect((await saved()).actualTimeSeconds).toBe(2);
    });

    it('saves the session when it resumes, so closing the app right after loses nothing', async () => {
        beginSession(600);
        jest.advanceTimersByTime(4300);
        pauseSession();
        jest.advanceTimersByTime(2000);
        resumeSession();
        expect(await saved()).toMatchObject({ pauseStartTimestamp: '', actualTimeSeconds: 4 });
    });

    it('saves the session when it stops', async () => {
        beginSession(600);
        jest.advanceTimersByTime(4500);
        stopSession();
        expect((await saved()).actualTimeSeconds).toBe(4);
        expect((await saved()).pauseStartTimestamp).not.toBe('');
    });

    it('does not turn the time into NaN when the pause moment is missing', () => {
        beginSession(600);
        jest.advanceTimersByTime(2000);
        pauseSession();
        updateActiveSession({ pauseStartTimestamp: '' });
        resumeSession();
        expect(Number.isFinite(sessionStore.get().active.pausedTimeSeconds)).toBe(true);
        expect(Number.isFinite(shown())).toBe(true);
    });

    it('never runs two timers at once, even when started twice', () => {
        beginSession(600);
        startTimer();
        expect(jest.getTimerCount()).toBe(1);
    });
});
