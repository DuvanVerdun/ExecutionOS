import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import SessionScreen from '@/app/session';
import { setSignedIn } from '@/auth/state';
import type { SessionPhase } from '@/session/motion';
import { sessionStore, updateActiveSession } from '@/session/state';
import { resetSessionState } from '@/session/timer';
import type { ActiveSession } from '@/types/session';
import { writes } from '../firebase';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(router.replace).mockClear();
    setSignedIn('u1');
});

afterEach(() => {
    resetSessionState();
    jest.useRealTimers();
});

/** Open the screen on one of its sides, with a session that was paused halfway. */
async function openSession(phase: SessionPhase, session: Partial<ActiveSession> = {}): Promise<void> {
    updateActiveSession({
        currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300, percentageCompleted: 50,
        startTimestamp: new Date(Date.now() - 300_000).toISOString(), pauseStartTimestamp: new Date().toISOString(), ...session
    });
    jest.mocked(useLocalSearchParams).mockReturnValue({ phase });
    await render(<SessionScreen />);
}

describe.each(['ring', 'sheet'] as const)('the session screen with the %s design', (reviewDesign) => {
    it('shows what the session came to', async () => {
        await openSession('review', { reviewDesign });
        expect(screen.getByDisplayValue('Write')).toBeOnTheScreen();
        expect(screen.getByText('50%')).toBeOnTheScreen();
        expect(screen.getByText('5m')).toBeOnTheScreen();
        expect(screen.getByText('Target: 10m')).toBeOnTheScreen();
        expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
    });

    it('goes back to Focus on Continue', async () => {
        await openSession('review', { reviewDesign });
        await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
        expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
        expect(screen.getByRole('button', { name: 'Pause' })).toBeOnTheScreen();
        expect(sessionStore.get().active.isTimerRunning).toBe(true);
    });

    it('opens Review on Stop, and the percentage counts up to the real one', async () => {
        await openSession('focus', { reviewDesign });
        await fireEvent.press(screen.getByRole('button', { name: 'Stop' }));
        await act(() => jest.advanceTimersByTimeAsync(3000));
        expect(screen.getByText('50%')).toBeOnTheScreen();
        expect(sessionStore.get().active.isTimerRunning).toBe(false);
    });

    it('saves the session on Finish, and celebrates the first one of the day', async () => {
        await openSession('review', { reviewDesign });
        await fireEvent.press(screen.getByRole('button', { name: 'Finish' }));
        await act(() => jest.advanceTimersByTimeAsync(5000));
        expect(writes).toHaveLength(1);
        expect(router.replace).toHaveBeenCalledWith('/streak');
    });
});
