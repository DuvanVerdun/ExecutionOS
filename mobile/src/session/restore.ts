import { t } from '@/i18n/i18n';
import { showMessage } from '@/message';
import { reviewStore, sessionStore } from './state';
import { loadActiveSession } from './storage';
import { syncOfflineWork } from './sync';

/**
 * Bring back the work that the app had when it closed. A session that was running comes back paused.
 * Return the screen to open: Review for a session whose save did not finish, Focus for one in progress, or null when there is none.
 * Without saved work, the sessions that waited to be sent go out.
 */
export async function restoreSavedWork(): Promise<'focus' | 'review' | null> {
    let isRestored = false;
    try {
        isRestored = await loadActiveSession();
    } catch (error) {
        console.error('Could not restore the active session:', error);
        showMessage(t('startup.restoreFailed'));
    }
    if (!isRestored) {
        void syncOfflineWork();
        return null;
    }
    if (sessionStore.get().pendingSubmission) {
        reviewStore.update({ finishLabel: 'Try again' });
        return 'review';
    }
    return 'focus';
}
