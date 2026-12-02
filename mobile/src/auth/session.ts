import { logout } from './api';
import { refreshAccessToken } from './http';
import { authStore, setSignedIn, setSignedOut } from './state';
import { clearRefreshToken } from './storage';

/** Sign the user in again from the refresh token of the phone, when the app opens. Without a valid token the user is signed out. */
export async function restoreSession(): Promise<void> {
    authStore.update({ status: 'starting' });
    try {
        const credentials = await refreshAccessToken();
        if (credentials === null) setSignedOut();
        else setSignedIn(credentials);
    } catch {
        authStore.update({ status: 'unreachable' });
    }
}

/** End the session on the server and forget it on the phone. Return false when the server could not end it. */
export async function signOut(): Promise<boolean> {
    try {
        const result = await logout();
        if (!result.success) return false;
    } catch {
        return false;
    }
    await clearRefreshToken();
    setSignedOut();
    return true;
}
