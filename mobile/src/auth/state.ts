import { createStore } from '@/lib/store';
import type { Credentials } from '@/types/api';

/** Where the app is with the sign-in: still checking, the backend could not be reached, signed out, or signed in. */
export type AuthStatus = 'starting' | 'unreachable' | 'signedOut' | 'signedIn';

interface AuthState {
    status: AuthStatus;
    /** The access token lives only here, in memory. It is never written to the phone. */
    accessToken: string | null;
    userId: number | null;
    username: string;
}

export const authStore = createStore<AuthState>({
    status: 'starting',
    accessToken: null,
    userId: null,
    username: ''
});

/** Keep the credentials of a sign-in, a registration or a refresh. */
export function setSignedIn(credentials: Credentials): void {
    authStore.set({
        status: 'signedIn',
        accessToken: credentials.access_token,
        userId: credentials.user_id,
        username: credentials.username
    });
}

/** Forget the user. */
export function setSignedOut(): void {
    authStore.set({ status: 'signedOut', accessToken: null, userId: null, username: '' });
}
