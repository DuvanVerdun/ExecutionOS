import { authStore } from '../auth/state';
import { leaveDashboardScreen, resetDashboardData } from '../dashboard/dashboard';
import { scrollToTopOnMobile } from '../lib/viewport';
import { stopSessionRecords } from '../session/records';
import { focusStore } from '../session/ui-state';
import { saveLastScreen } from '../shared/last-screen';
import { addBeforeSwitchHook } from '../shared/navigation';
import { isHeaderScreenName } from '../types/screens';

/** Add every step that must run around a screen change, in the order the steps must run. */
export function registerNavigationHooks(): void {
    addBeforeSwitchHook(/** Remember the screen that the user opens, so a reload can return to it. */ (nextScreen) => {
        const { userId } = authStore.get();
        if (userId !== null && isHeaderScreenName(nextScreen)) saveLastScreen(userId, nextScreen);
    });
    addBeforeSwitchHook(/** Stop Dashboard loading when leaving the Dashboard. */ (nextScreen, currentScreen) => {
        if (currentScreen === 'dashboard' && nextScreen !== 'dashboard') leaveDashboardScreen();
    });
    addBeforeSwitchHook(/** Forget the sessions and Dashboard data when the user reaches Login, Register or Loading. */ (nextScreen) => {
        if (nextScreen === 'login' || nextScreen === 'register' || nextScreen === 'loading') {
            stopSessionRecords();
            resetDashboardData();
        }
    });
    addBeforeSwitchHook(/** Start every screen at the top on mobile. */ () => {
        scrollToTopOnMobile();
    });
    addBeforeSwitchHook(/** Prepare the Focus screen before it shows. */ (nextScreen, currentScreen) => {
        if (nextScreen === 'focus' && currentScreen === 'loading') {
            focusStore.set({ pauseLabel: 'Resume' });
        }
    });
}
