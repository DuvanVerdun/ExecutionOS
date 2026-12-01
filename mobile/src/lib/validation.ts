import { t } from '@/i18n/i18n';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Return the first unmet password requirement, or an empty string. */
export function getPasswordError(password: string): string {
    if (password.length < 12) return t('auth.password.tooShort');
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]).+$/;
    if (!regex.test(password)) return t('auth.password.tooWeak');
    return '';
}

/** Return what is wrong with an email, or an empty string. */
export function getEmailError(email: string): string {
    if (!email) return t('auth.register.emailRequired');
    if (!email.includes('@')) return t('auth.register.emailMissingAt');
    if (!email.split('@')[1]) return t('auth.register.emailMissingDomain');
    if (!EMAIL_PATTERN.test(email)) return t('auth.register.emailInvalid');
    return '';
}
