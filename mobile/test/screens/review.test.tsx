import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import ReviewScreen from '@/app/review';
import { setSignedIn } from '@/auth/state';
import { sessionStore, updateActiveSession } from '@/session/state';
import { resetSessionState } from '@/session/timer';
import { writes } from '../firebase';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

beforeEach(async () => {
    jest.useFakeTimers();
    jest.mocked(router.replace).mockClear();
    jest.mocked(router.dismissTo).mockClear();
    setSignedIn('u1');
    updateActiveSession({
        currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300, percentageCompleted: 50,
        startTimestamp: new Date().toISOString(), pauseStartTimestamp: new Date().toISOString()
    });
    await render(<ReviewScreen />);
});

afterEach(() => {
    resetSessionState();
    jest.useRealTimers();
});

describe('the Review screen', () => {
    it('shows what the session came to', () => {
        expect(screen.getByDisplayValue('Write')).toBeOnTheScreen();
        expect(screen.getByText('50%')).toBeOnTheScreen();
        expect(screen.getByText('Target: 10m')).toBeOnTheScreen();
    });

    it('goes back to Focus on Continue', async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
        expect(router.replace).toHaveBeenCalledWith('/focus');
        expect(sessionStore.get().active.isTimerRunning).toBe(true);
    });

    it('saves the session on Finish', async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Finish' }));
        await act(() => jest.advanceTimersByTimeAsync(5000));
        expect(writes).toHaveLength(1);
    });
});
