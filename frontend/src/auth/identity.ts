import { sessionStore } from '../session/state';
import { setFloatingMessage } from '../shared/floating-message';
import { authStore } from './state';

/** Store the signed-in account. Another account starts with no pending submission. */
export function setAuthenticatedUser(userId: string): void {
    if (authStore.get().userId !== userId) {
        sessionStore.update({ pendingSubmission: null });
        setFloatingMessage('');
    }
    authStore.set({ userId });
}

/** Clear the signed-in account and the feedback shown to it. */
export function clearAuthenticatedUser(): void {
    authStore.set({ userId: null });
    setFloatingMessage('');
}
