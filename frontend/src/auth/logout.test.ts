import { beforeEach, describe, expect, it, vi } from 'vitest';
import { answerConfirm, confirmStore } from '../shared/confirm';
import { floatingMessageStore } from '../shared/floating-message';
import { loadLastScreen, saveLastScreen } from '../shared/last-screen';
import { getCurrentScreenName, screenStore } from '../shared/navigation';
import { fakeFirebase } from '../test/firebase';
import { handleLogout } from './logout';
import { authStore } from './state';

beforeEach(() => {
    authStore.set({ userId: 'u1' });
    screenStore.set({ screen: 'plan' });
    fakeFirebase.signIn('u1');
});

describe('logging out', () => {
    it('asks first, and does nothing when the user cancels', async () => {
        const logout = handleLogout('plan');
        expect(confirmStore.get().request?.message).toBe('Are you sure you want to log out?');
        answerConfirm(false);
        await logout;
        expect(authStore.get().userId).toBe('u1');
        expect(getCurrentScreenName()).toBe('plan');
    });

    it('signs out, forgets the last screen and shows Login when the user confirms', async () => {
        saveLastScreen('u1', 'dashboard');
        const logout = handleLogout('plan');
        answerConfirm(true);
        await logout;
        expect(authStore.get().userId).toBeNull();
        expect(loadLastScreen('u1')).toBeNull();
        expect(getCurrentScreenName()).toBe('login');
    });

    it('shows an error message, and stays signed in, when signing out fails', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        fakeFirebase.failAuth(new Error('storage is blocked'));
        const logout = handleLogout('plan');
        answerConfirm(true);
        await logout;
        expect(floatingMessageStore.get()).toMatchObject({ message: 'An unexpected network/server connection error occurred', error: true });
        expect(authStore.get().userId).toBe('u1');
    });
});
