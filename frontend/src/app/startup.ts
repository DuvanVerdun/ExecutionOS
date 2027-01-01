import { setAuthenticatedUser } from '../auth/identity';
import { authStore } from '../auth/state';
import { initializeDashboardState } from '../dashboard/dashboard';
import { auth } from '../firebase';
import { t } from '../i18n/i18n';
import { createStore } from '../lib/store';
import { handleFinishWork } from '../session/review';
import { sessionStore } from '../session/state';
import { loadActiveSession } from '../session/storage';
import { syncOfflineWork } from '../session/sync';
import { focusStore } from '../session/ui-state';
import { setFloatingMessage } from '../shared/floating-message';
import { goToHeaderScreen } from '../header/header-navigation';
import { loadLastScreen } from '../shared/last-screen';
import { navigateTo } from '../shared/navigation';
import { initializeStreakState, loadStreak } from '../streak/streak';
import type { ScreenName } from '../types/screens';

/** What the Loading screen shows: the spinner, or the error with its Retry button. */
export const loadingStore = createStore<{ hasError: boolean; isRetrying: boolean }>({
    hasError: false,
    isRetrying: false
});

/** Restore authentication and route to the appropriate initial screen. */
export async function initializeApp(): Promise<void> {
    try {
        await auth.authStateReady();
        if (auth.currentUser) setAuthenticatedUser(auth.currentUser.uid);
        initializeDashboardState();
        initializeStreakState();
    } catch (error) {
        console.error('Could not start the app:', error);
        loadingStore.update({ hasError: true });
        return;
    }
    await routeToInitialScreen();
}

/** Retry application initialization from the Loading screen. */
export async function retryInitialization(): Promise<void> {
    if (loadingStore.get().isRetrying) return;
    loadingStore.set({ hasError: false, isRetrying: true });
    try {
        await initializeApp();
    } finally {
        loadingStore.update({ isRetrying: false });
    }
}

/** Open the screen that the user had before a reload. Open Plan when there is none. */
async function openLastScreen(userId: string, currentScreen: ScreenName): Promise<void> {
    const lastScreen = loadLastScreen(userId);
    if (lastScreen === 'dashboard') {
        await goToHeaderScreen('dashboard', currentScreen);
        return;
    }
    navigateTo(lastScreen ?? 'plan', currentScreen);
    await loadStreak();
}

/** Restore work or retry a pending Finish after authentication. Nobody signed in sees Login. */
export async function routeToInitialScreen(currentScreen: ScreenName = 'loading'): Promise<void> {
    const { userId } = authStore.get();
    if (userId === null) {
        navigateTo('login', currentScreen);
        return;
    }
    let restoredSession = false;
    try {
        restoredSession = loadActiveSession();
    } catch (error) {
        console.error('Could not restore the active session:', error);
        setFloatingMessage(t('startup.restoreFailed'));
    }
    if (restoredSession && sessionStore.get().pendingSubmission) {
        navigateTo('review', currentScreen);
        await handleFinishWork();
        return;
    }
    void syncOfflineWork();
    if (!restoredSession) {
        await openLastScreen(userId, currentScreen);
        return;
    }
    navigateTo('focus', currentScreen);
    focusStore.set({ pauseLabel: 'Resume' });
}
