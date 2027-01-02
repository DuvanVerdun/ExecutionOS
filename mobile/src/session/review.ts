import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { authStore } from '@/auth/state';
import { resetDashboardData } from '@/dashboard/dashboard';
import { t } from '@/i18n/i18n';
import { errorCode, isRefusedWrite } from '@/lib/errors';
import { waitForMinimumFeedback } from '@/lib/timing';
import { showMessage } from '@/message';
import { loadStreakCelebration, showStreakCelebration } from '@/streak/celebration';
import { loadStreak } from '@/streak/streak';
import type { SessionSubmission } from '@/types/session';
import { postSession } from './api';
import { getMissionError } from './plan';
import { EMPTY_PLAN, planDraftStore, reviewStore, sessionStore, updateActiveSession } from './state';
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
    updateActiveSession({ currentMission: mission });
    void saveActiveSession(sessionStore.get().active);
}

/** Clear completed work state and reset mission controls. */
async function resetApp(): Promise<void> {
    sessionStore.update({ pendingSubmission: null });
    resetSessionState();
    planDraftStore.set(EMPTY_PLAN);
    await clearActiveSession();
}

/** How a finished session ended: saved on the server, kept in the queue of the phone, or not done at all. */
export type FinishOutcome = 'saved' | 'queued' | 'failed';

/** Tell the user how a finished session ended. */
export function showFinishMessage(outcome: Exclude<FinishOutcome, 'failed'>): void {
    showMessage(outcome === 'saved' ? t('session.saved') : t('session.savedOffline'), { isSuccess: outcome === 'saved' });
}

/** Return the submission that is waiting to be saved, or make one from the reviewed session. */
async function takeSubmission(): Promise<SessionSubmission> {
    const { active, pendingSubmission } = sessionStore.get();
    const submission = pendingSubmission ?? {
        submissionId: randomUUID(),
        date: new Date().toISOString(),
        mission: active.currentMission,
        category: active.category,
        targetTimeSeconds: active.targetTimeSeconds,
        actualTimeSeconds: active.actualTimeSeconds
    };
    sessionStore.update({ pendingSubmission: submission });
    await saveActiveSession(sessionStore.get().active);
    return submission;
}

/** Remove a submission from the queue once the server has it. It stays queued if that fails, and saving it again is harmless. */
async function removeSynced(userId: string, submissionId: string): Promise<void> {
    try {
        await sessionQueue.remove(userId, submissionId);
    } catch (error) {
        console.error('Could not remove synced session:', error);
    }
}

/** Queue a submission and send it to the server. A submission that stays only here explains why under the buttons. */
async function sendSubmission(userId: string, submission: SessionSubmission): Promise<FinishOutcome> {
    let isQueued = false;
    try {
        await sessionQueue.add(userId, submission);
        isQueued = true;
    } catch (error) {
        console.error('Could not queue session:', error);
    }
    try {
        await postSession(submission, userId);
    } catch (error) {
        console.error('Save error:', error);
        if (isRefusedWrite(errorCode(error))) {
            if (isQueued) await sessionQueue.remove(userId, submission.submissionId);
            sessionStore.update({ pendingSubmission: null });
            await saveActiveSession(sessionStore.get().active);
            reviewStore.update({ saveMessage: t('review.rejected') });
            return 'failed';
        }
        if (isQueued) return 'queued';
        reviewStore.update({ saveMessage: t('review.notSaved') });
        return 'failed';
    }
    if (isQueued) await removeSynced(userId, submission.submissionId);
    return 'saved';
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
    let outcome: FinishOutcome = 'failed';
    try {
        const sent = await sendSubmission(userId, await takeSubmission());
        if (sent === 'failed') return 'failed';
        const celebration = sent === 'saved' ? await loadStreakCelebration() : null;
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
        outcome = sent;
    } catch (error) {
        console.error('Could not finish session:', error);
        reviewStore.update({ saveMessage: t('session.finishFailed') });
    } finally {
        sessionStore.update({ isFinishing: false });
        reviewStore.update({ finishLabel: sessionStore.get().pendingSubmission ? 'Try again' : 'Finish' });
    }
    return outcome;
}
