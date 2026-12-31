import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { t } from '../i18n/i18n';
import { getCurrentScreenName, navigateTo } from '../shared/navigation';
import { authFormStore } from './forms-state';
import { clearAuthenticatedUser } from './identity';
import { authStore } from './state';

/** Send the user to Login when Firebase ends the sign-in by itself, like after a password change on another device. */
export function watchSignOut(): void {
    onAuthStateChanged(auth, /** Leave the signed-in screens when the account is gone. */ (user) => {
        if (user !== null || authStore.get().userId === null) return;
        const screen = getCurrentScreenName();
        clearAuthenticatedUser();
        authFormStore.update({ loginError: t('auth.signInAgain') });
        navigateTo('login', screen);
    });
}
