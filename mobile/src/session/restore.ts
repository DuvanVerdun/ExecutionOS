import { t } from '@/i18n/i18n';
import { createStore } from '@/lib/store';
import { showMessage } from '@/message';
import { reviewStore, sessionStore } from './state';
import { loadActiveSession } from './storage';
import { syncOfflineWork } from './sync';

type RestoredScreen = 'focus' | 'review';

/** Whether the app looked for saved work after the sign-in, and the screen that the work needs. */
export const restoreStore = createStore<{ status: 'idle' | 'checking' | 'done'; screen: RestoredScreen | null }>({ status: 'idle', screen: null });

/**
 * Bring back the work that the app had when it closed. A session that was running comes back paused.
 * Return the screen to open: Review for a session whose save did not finish, Focus for one in progress, or null when there is none.
 * Without saved work, the sessions that waited to be sent go out.
 */
async function restoreSavedWork(): Promise<RestoredScreen | null> {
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

/** Look for saved work after a sign-in. The app waits for this before it shows a screen, so it opens on the right one. */
export async function checkSavedWork(): Promise<void> {
    restoreStore.set({ status: 'checking', screen: null });
    restoreStore.set({ status: 'done', screen: await restoreSavedWork() });
}

/** Forget the look for saved work, so the next sign-in looks again. */
export function resetSavedWorkCheck(): void {
    restoreStore.set({ status: 'idle', screen: null });
}

/** Return the screen that the saved work needs, once. The next call returns null. */
export function takeRestoredScreen(): RestoredScreen | null {
    const { screen } = restoreStore.get();
    restoreStore.update({ screen: null });
    return screen;
}
