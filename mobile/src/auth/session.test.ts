import { fakeFirebase, FakeFirebaseError } from '../../test/firebase';
import { login, register } from './api';
import { signOut, watchSignIn } from './session';
import { authStore } from './state';

let stopWatching: () => void;

beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    stopWatching = watchSignIn();
});

afterEach(() => {
    stopWatching();
});

describe('the sign-in', () => {
    it('follows a new account, also when the email has spaces around it', async () => {
        const userId = await register(' a@example.com ', 'Abcdefghij1!');
        expect(authStore.get()).toEqual({ status: 'signedIn', userId });
        await signOut();
        expect(await login('a@example.com', 'Abcdefghij1!')).toBe(userId);
    });

    it('forgets the user when the sign-in ends outside the app', () => {
        fakeFirebase.signIn('u1');
        fakeFirebase.expireSignIn();
        expect(authStore.get()).toEqual({ status: 'signedOut', userId: null });
    });

    it('says so when signing out fails', async () => {
        fakeFirebase.signIn('u1');
        fakeFirebase.failAuth(new FakeFirebaseError('auth/network-request-failed'));
        expect(await signOut()).toBe(false);
        expect(authStore.get().userId).toBe('u1');
    });
});
