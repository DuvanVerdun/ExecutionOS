import { changePassword } from '../auth/api';
import { t } from '../i18n/i18n';
import { errorCode } from '../lib/errors';
import { getPasswordError } from '../lib/validation';

/** The field of a password change that a message is about, or the whole form. */
export type PasswordField = 'current' | 'new' | 'confirm' | 'form';

/** How a change of the password ended: saved, or with the message and the field it is about. */
export type PasswordOutcome = { kind: 'saved' } | { kind: 'error'; field: PasswordField; message: string };

/** Return the outcome of a change of the password that failed. */
function failure(field: PasswordField, message: string): PasswordOutcome {
    return { kind: 'error', field, message };
}

/** Check the new password and change it. The other devices are signed out, and this one stays signed in. */
export async function submitPasswordChange(current: string, next: string, confirmation: string): Promise<PasswordOutcome> {
    if (current === '') return failure('current', t('settings.currentPasswordRequired'));
    const weakness = getPasswordError(next);
    if (weakness !== '') return failure('new', weakness);
    if (next !== confirmation) return failure('confirm', t('settings.passwordMismatch'));
    try {
        await changePassword(current, next);
        return { kind: 'saved' };
    } catch (error) {
        const code = errorCode(error);
        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return failure('current', t('settings.passwordWrong'));
        console.error('Password change error:', error);
        return failure('form', t('settings.actionFailed'));
    }
}
