import { createStore } from '../lib/store';

interface AuthState {
    /** The signed-in account, or null when nobody is signed in. */
    userId: string | null;
}

export const authStore = createStore<AuthState>({ userId: null });
