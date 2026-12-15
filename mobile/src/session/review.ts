import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { authStore } from '@/auth/state';
import { resetDashboardData } from '@/dashboard/dashboard';
import { t } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { waitForMinimumFeedback } from '@/lib/timing';
import { showMessage } from '@/message';
import { handleRoomMissionChange } from '@/rooms/room-session';
import { roomSessionStore } from '@/rooms/room-session-state';
import { loadStreakCelebration, showStreakCelebration } from '@/streak/celebration';
import { loadStreak } from '@/streak/streak';
import { postSession } from './api';
import { getMissionError } from './plan';
import { planDraftStore, reviewStore, sessionStore, updateActiveSession } from './state';
import { clearActiveSession, saveActiveSession, sessionQueue } from './storage';
import { resetSessionState, resumeSession } from './timer';

/** Put the reviewed work back on the timer, unless a save is under way or waiting. Return whether it runs again. */
export function handleContinueWork(): boolean {
    const { isFinishing, pendingSubmission } = sessionStore.get();
    if (isFinishing || pendingSubmission) return false;
    reviewStore.update({ saveMessage: '' });
    resumeSession();
    return true;
}

/** Change the mission of the reviewed session. An invalid mission changes nothing, and the problem shows under the buttons. */
export function handleMissionChange(value: string): void {
    const problem = getMissionError(value);
    reviewStore.update({ saveMessage: problem });
    if (problem) return;
    const mission = value.trim();
    if (roomSessionStore.get().active) {
        void handleRoomMissionChange(mission);
        return;
    }
    updateActiveSession({ currentMission: mission });
    void saveActiveSession(sessionStore.get().active);
}

/** Clear completed work state and reset mission controls. */
async function resetApp(): Promise<void> {
    sessionStore.update({ pendingSubmission: null });
    resetSessionState();
    planDraftStore.set({ mission: '', targetTime: '00:00' });
    await clearActiveSession();
}

/** How a finished session ended: saved on the server, kept in the queue of the phone, or not done at all. */
export type FinishOutcome = 'saved' | 'queued' | 'failed';

/** Tell the user how a finished session ended. */
export function showFinishMessage(outcome: Exclude<FinishOutcome, 'failed'>): void {
    showMessage(outcome === 'saved' ? t('session.saved') : t('session.savedOffline'), { isSuccess: outcome === 'saved' });
}

/**
 * Save or queue the exact submission, and report what happened. A failed one leaves the work where it was.
 * When the session was the first of the day, the streak celebration is set for the streak screen.
 */
export async function handleFinishWork(): Promise<FinishOutcome> {
    if (sessionStore.get().isFinishing) return 'failed';
    const userId = authStore.get().userId;
    if (userId == null) {
        reviewStore.update({ saveMessage: t('review.signInFirst') });
        return 'failed';
    }
    sessionStore.update({ isFinishing: true });
    const feedbackStartedAt = performance.now();
    reviewStore.update({
        finishLabel: sessionStore.get().pendingSubmission ? 'Retrying…' : 'Saving…',
        saveMessage: ''
    });
    const active = sessionStore.get().active;
    const submission = sessionStore.get().pendingSubmission ?? {
        submissionId: randomUUID(),
        date: new Date().toISOString(),
        mission: active.currentMission,
        targetTimeSeconds: active.targetTimeSeconds,
        actualTimeSeconds: active.actualTimeSeconds
    };
    sessionStore.update({ pendingSubmission: submission });
    let outcome: FinishOutcome = 'failed';
    try {
        await saveActiveSession(sessionStore.get().active);
        let queued = false;
        try {
            await sessionQueue.add(userId, submission);
            queued = true;
        } catch (error) {
            console.error('Could not queue session:', error);
        }
        let saved = false;
        try {
            await postSession(submission, userId);
            saved = true;
        } catch (error) {
            console.error('Save error:', error);
            const status = errorStatus(error);
            const rejected = status !== undefined && status >= 400 && status < 500 && ![401, 403, 408, 429].includes(status);
            if (rejected) {
                if (queued) await sessionQueue.remove(userId, submission.submissionId);
                sessionStore.update({ pendingSubmission: null });
                await saveActiveSession(sessionStore.get().active);
                reviewStore.update({ saveMessage: t('review.rejected') });
                return 'failed';
            }
            if (!queued) {
                reviewStore.update({ saveMessage: t('review.notSaved') });
                return 'failed';
            }
        }
        if (saved && queued) {
            try {
                await sessionQueue.remove(userId, submission.submissionId);
            } catch (error) {
                console.error('Could not remove synced session:', error);
            }
        }
        const celebration = saved ? await loadStreakCelebration() : null;
        await waitForMinimumFeedback(feedbackStartedAt);
        await resetApp();
        resetDashboardData();
        void loadStreak();
        if (celebration) {
            showStreakCelebration(celebration, () => {
                router.dismissTo('/dashboard');
                showFinishMessage('saved');
            });
        }
        outcome = saved ? 'saved' : 'queued';
    } catch (error) {
        console.error('Could not finish session:', error);
        reviewStore.update({ saveMessage: t('session.finishFailed') });
    } finally {
        sessionStore.update({ isFinishing: false });
        reviewStore.update({ finishLabel: sessionStore.get().pendingSubmission ? 'Try again' : 'Finish' });
    }
    return outcome;
}
