import { authStore } from '../auth/state';
import { loadDashboard, resetDashboardData } from '../dashboard/dashboard';
import { t } from '../i18n/i18n';
import { errorCode, isRefusedWrite } from '../lib/errors';
import { waitForMinimumFeedback } from '../lib/timing';
import { setFloatingMessage } from '../shared/floating-message';
import { navigateTo } from '../shared/navigation';
import { loadStreakCelebration, showStreakCelebration, type StreakCelebration } from '../streak/celebration';
import type { ScreenName } from '../types/screens';
import type { SessionSubmission } from '../types/session';
import { postSession } from './api';
import { getMissionError } from './plan';
import { EMPTY_PLAN, planDraftStore, sessionStore, updateActiveSession } from './state';
import { clearActiveSession, persistActiveSession, sessionQueue } from './storage';
import { resetSessionState, resumeSession } from './timer';
import { focusStore, reviewStore } from './ui-state';

/** Resume reviewed work when no submission is pending. */
export function handleContinueWork(): void {
    const { isFinishing, pendingSubmission } = sessionStore.get();
    if (isFinishing || pendingSubmission) return;
    reviewStore.update({ saveMessage: '' });
    navigateTo('focus', 'review');
    focusStore.set({ pauseLabel: 'Pause' });
    resumeSession();
}

/** Change the mission of the reviewed session. An invalid mission changes nothing, and the problem shows under the buttons. */
export function handleMissionChange(value: string): void {
    const problem = getMissionError(value);
    reviewStore.update({ saveMessage: problem });
    if (problem) return;
    const mission = value.trim();
    updateActiveSession({ currentMission: mission });
    persistActiveSession();
}

/** Clear completed work state and reset mission controls. */
function resetApp(): void {
    sessionStore.update({ pendingSubmission: null });
    resetSessionState();
    planDraftStore.set(EMPTY_PLAN);
    try {
        clearActiveSession();
    } catch (error) {
        console.error('Could not clear the saved active session:', error);
    }
}

/** Return the submission that is waiting to be saved, or make one from the reviewed session. */
function takeSubmission(): SessionSubmission {
    const { active, pendingSubmission } = sessionStore.get();
    const submission = pendingSubmission ?? {
        submissionId: crypto.randomUUID(),
        date: new Date().toISOString(),
        mission: active.currentMission,
        category: active.category,
        targetTimeSeconds: active.targetTimeSeconds,
        actualTimeSeconds: active.actualTimeSeconds
    };
    sessionStore.update({ pendingSubmission: submission });
    persistActiveSession();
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

/** What happened to a submission. `stopped` leaves the user on Review, or on the screens of another account. */
type SendOutcome = 'saved' | 'queued' | 'stopped';

/** Queue a submission and send it to the server. A submission that stays only here explains why under the buttons. */
async function sendSubmission(userId: string, submission: SessionSubmission): Promise<SendOutcome> {
    let isQueued = false;
    try {
        await sessionQueue.add(userId, submission);
        isQueued = true;
    } catch (error) {
        console.error('Could not queue session:', error);
    }
    if (authStore.get().userId !== userId) return 'stopped';
    try {
        await postSession(submission, userId);
    } catch (error) {
        if (authStore.get().userId !== userId) return 'stopped';
        console.error('Save error:', error);
        if (isRefusedWrite(errorCode(error))) {
            if (isQueued) await sessionQueue.remove(userId, submission.submissionId);
            sessionStore.update({ pendingSubmission: null });
            persistActiveSession();
            reviewStore.update({ saveMessage: t('review.rejected') });
            return 'stopped';
        }
        if (isQueued) return 'queued';
        reviewStore.update({ saveMessage: t('review.notSaved') });
        return 'stopped';
    }
    if (authStore.get().userId !== userId) return 'stopped';
    if (isQueued) await removeSynced(userId, submission.submissionId);
    return 'saved';
}

/** Leave Review for the Dashboard, through the streak screen when this session made the streak grow. */
async function openDashboardAfterFinish(isSaved: boolean, celebration: StreakCelebration | null): Promise<void> {
    resetApp();
    resetDashboardData();
    const loadingDashboard = loadDashboard();
    /** Show the Dashboard, which is already loading, with the outcome of the save. */
    const showDashboard = (from: ScreenName): void => {
        navigateTo('dashboard', from);
        setFloatingMessage(isSaved ? t('session.saved') : t('session.savedOffline'), { saved: isSaved });
    };
    if (celebration) showStreakCelebration(celebration, 'review', () => { showDashboard('streak'); });
    else showDashboard('review');
    await loadingDashboard;
}

/** Save or queue the exact submission and show its outcome on Dashboard. */
export async function handleFinishWork(): Promise<void> {
    if (sessionStore.get().isFinishing) return;
    const { userId } = authStore.get();
    if (userId === null) {
        reviewStore.update({ saveMessage: t('review.signInFirst') });
        return;
    }
    sessionStore.update({ isFinishing: true });
    const feedbackStartedAt = performance.now();
    reviewStore.update({
        finishLabel: sessionStore.get().pendingSubmission ? 'Retrying…' : 'Saving…',
        saveMessage: ''
    });
    try {
        const outcome = await sendSubmission(userId, takeSubmission());
        if (outcome === 'stopped') return;
        const celebration = outcome === 'saved' ? await loadStreakCelebration() : null;
        await waitForMinimumFeedback(feedbackStartedAt);
        if (authStore.get().userId !== userId) return;
        await openDashboardAfterFinish(outcome === 'saved', celebration);
    } catch (error) {
        console.error('Could not finish session:', error);
        reviewStore.update({ saveMessage: t('session.finishFailed') });
    } finally {
        await waitForMinimumFeedback(feedbackStartedAt);
        sessionStore.update({ isFinishing: false });
        reviewStore.update({ finishLabel: sessionStore.get().pendingSubmission ? 'Try again' : 'Finish' });
    }
}
