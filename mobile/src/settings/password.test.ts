import { fakeFirebase, FakeFirebaseError } from '../../test/firebase';
import { t } from '@/i18n/i18n';
import { submitPasswordChange } from './password';

const CURRENT = 'Abcdefghij1!';
const NEXT = 'Zyxwvutsrq9?';

beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    fakeFirebase.addAccount('a@example.com', CURRENT, 'u1');
    fakeFirebase.signIn('u1', 'a@example.com');
});

describe('changing the password', () => {
    it('saves a good new password', async () => {
        expect(await submitPasswordChange(CURRENT, NEXT, NEXT)).toEqual({ kind: 'saved' });
    });

    it.each([
        ['', NEXT, NEXT, 'current'],
        [CURRENT, 'short', 'short', 'new'],
        [CURRENT, NEXT, `${NEXT}x`, 'confirm'],
        ['Wrong-password-1', NEXT, NEXT, 'current']
    ])('points to the field that is wrong (%s, %s, %s)', async (current, next, confirmation, field) => {
        expect(await submitPasswordChange(current, next, confirmation)).toMatchObject({ kind: 'error', field });
    });

    it('reports another failure for the whole form', async () => {
        fakeFirebase.failAuth(new FakeFirebaseError('auth/network-request-failed'));
        expect(await submitPasswordChange(CURRENT, NEXT, NEXT)).toEqual({ kind: 'error', field: 'form', message: t('settings.actionFailed') });
    });
});
