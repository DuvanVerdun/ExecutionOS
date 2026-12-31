import { createStore } from '@/lib/store';

/** Where the app is with the sign-in: still checking, signed out, or signed in. */
export type AuthStatus = 'starting' | 'signedOut' | 'signedIn';

export const authStore = createStore<{ status: AuthStatus; userId: string | null }>({ status: 'starting', userId: null });

/** Keep the account of a sign-in. */
export function setSignedIn(userId: string): void {
    authStore.set({ status: 'signedIn', userId });
}

/** Forget the user. */
export function setSignedOut(): void {
    authStore.set({ status: 'signedOut', userId: null });
}
