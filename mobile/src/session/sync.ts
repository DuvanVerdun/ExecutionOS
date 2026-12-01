import { authStore } from '@/auth/state';
import { resetDashboardData } from '@/dashboard/dashboard';
import { t } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { showMessage } from '@/message';
import { loadStreak } from '@/streak/streak';
import { postSession } from './api';
import { sessionStore } from './state';
import { sessionQueue } from './storage';

let isSyncingSessions = false;

/** Send the sessions that the phone kept while it had no way to reach the server. */
export async function syncOfflineWork(): Promise<void> {
    if (!authStore.get().accessToken || isSyncingSessions || sessionStore.get().isFinishing) return;
    const userId = authStore.get().userId;
    if (userId === null) return;
    isSyncingSessions = true;
    let queueLoaded = false;
    try {
        const items = await sessionQueue.load(userId);
        queueLoaded = true;
        if (!items.length) return;
        for (const item of items) {
            if (authStore.get().userId !== userId) return;
            await postSession(item, userId);
            await sessionQueue.remove(userId, item.submissionId);
        }
        resetDashboardData();
        void loadStreak();
        showMessage(t('sync.done'), { isSuccess: true });
    } catch (error) {
        console.error('Session sync failed:', error);
        if (authStore.get().userId !== userId) return;
        const status = errorStatus(error);
        let message = t('sync.waiting');
        if (!queueLoaded) message = t('sync.unreadable');
        else if (status === 401 || status === 403) message = t('sync.signIn');
        else if (status === 400 || status === 409) message = t('sync.needsAttention');
        showMessage(message);
    } finally {
        isSyncingSessions = false;
    }
}
