import { setSignedIn } from '@/auth/state';
import { checkSavedWork, restoreStore, takeRestoredScreen } from './restore';
import { reviewStore, sessionStore, updateActiveSession } from './state';
import { saveActiveSession } from './storage';

/** Leave a paused session on the phone, as closing the app does. */
async function leaveWork(): Promise<void> {
    updateActiveSession({ currentMission: 'Write', targetTimeSeconds: 600, startTimestamp: '2026-11-09T12:00:00.000Z', pauseStartTimestamp: '2026-11-09T12:01:00.000Z' });
    await saveActiveSession(sessionStore.get().active);
}

beforeEach(() => {
    setSignedIn('u1');
});

describe('looking for saved work after a sign-in', () => {
    it('opens no screen when there is none', async () => {
        await checkSavedWork();
        expect(restoreStore.get()).toEqual({ status: 'done', screen: null });
    });

    it('opens Focus for a session in progress, only once', async () => {
        await leaveWork();
        await checkSavedWork();
        expect(takeRestoredScreen()).toBe('focus');
        expect(takeRestoredScreen()).toBeNull();
    });

    it('opens Review for a session whose save did not finish', async () => {
        sessionStore.update({ pendingSubmission: { submissionId: 'p', date: '2026-11-09T12:01:00.000Z', mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 60 } });
        await leaveWork();
        await checkSavedWork();
        expect(takeRestoredScreen()).toBe('review');
        expect(reviewStore.get().finishLabel).toBe('Try again');
    });
});
