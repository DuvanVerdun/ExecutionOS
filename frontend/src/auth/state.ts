import { createStore } from '../lib/store';

interface AuthState {
    /** The signed-in account, or null when nobody is signed in. */
    userId: string | null;
}

export const authStore = createStore<AuthState>({ userId: null });

/** Return the signed-in account, or fail when there is none. */
export function requireUserId(): string {
    const { userId } = authStore.get();
    if (userId === null) throw new Error('Nobody is signed in');
    return userId;
}
