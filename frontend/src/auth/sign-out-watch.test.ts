import { describe, expect, it } from 'vitest';
import { getCurrentScreenName, screenStore } from '../shared/navigation';
import { fakeFirebase } from '../test/firebase';
import { authFormStore } from './forms-state';
import { watchSignOut } from './sign-out-watch';
import { authStore } from './state';

describe('a sign-in that ends by itself', () => {
    it('sends the user to Login and says why', () => {
        watchSignOut();
        authStore.set({ userId: 'u1' });
        screenStore.set({ screen: 'dashboard' });
        fakeFirebase.expireSignIn();
        expect(authStore.get().userId).toBeNull();
        expect(getCurrentScreenName()).toBe('login');
        expect(authFormStore.get().loginError).toBe('Please sign in again. Queued sessions remain on this browser.');
    });
});
