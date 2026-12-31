import { t } from '../i18n/i18n';
import { confirmAction } from '../shared/confirm';
import { setFloatingMessage } from '../shared/floating-message';
import { clearLastScreen } from '../shared/last-screen';
import { navigateTo } from '../shared/navigation';
import type { ScreenName } from '../types/screens';
import { logout } from './api';
import { clearAuthenticatedUser, setAuthenticatedUser } from './identity';
import { authStore } from './state';

/** After the user confirms, sign out and return to Login. */
export async function handleLogout(currentScreen: ScreenName): Promise<void> {
    if (!await confirmAction({ message: t('auth.logoutConfirm'), confirmLabel: t('header.logout') })) return;
    const { userId } = authStore.get();
    if (userId === null) return;
    clearAuthenticatedUser();
    try {
        await logout();
        clearLastScreen();
        navigateTo('login', currentScreen);
    } catch (error) {
        console.error('Logout failed:', error);
        setAuthenticatedUser(userId);
        setFloatingMessage(t('auth.logoutFailed'), { error: true });
    }
}
