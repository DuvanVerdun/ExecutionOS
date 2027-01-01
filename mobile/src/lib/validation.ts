import { t } from '@/i18n/i18n';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Return whether a text has the shape of an email. */
export function isEmail(text: string): boolean {
    return EMAIL_PATTERN.test(text);
}

/** What a password needs, in the order the Register screen lists it. */
const PASSWORD_RULES = [
    { key: 'length', isMetBy: /^.{12,}$/s },
    { key: 'uppercase', isMetBy: /[A-Z]/ },
    { key: 'lowercase', isMetBy: /[a-z]/ },
    { key: 'number', isMetBy: /\d/ },
    { key: 'symbol', isMetBy: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/ }
] as const;

interface PasswordRule {
    key: (typeof PASSWORD_RULES)[number]['key'];
    isMet: boolean;
}

/** Say which requirements a password meets. */
export function getPasswordRules(password: string): PasswordRule[] {
    return PASSWORD_RULES.map(/** Check one requirement. */ ({ key, isMetBy }) => ({ key, isMet: isMetBy.test(password) }));
}

/** Return the first unmet password requirement, or an empty string. */
export function getPasswordError(password: string): string {
    const unmet = getPasswordRules(password).find(/** Find the first one missing. */ ({ isMet }) => !isMet);
    if (unmet === undefined) return '';
    return unmet.key === 'length' ? t('auth.password.tooShort') : t('auth.password.tooWeak');
}

/** Return what is wrong with an email, or an empty string. */
export function getEmailError(email: string): string {
    if (!email) return t('auth.register.emailRequired');
    if (!email.includes('@')) return t('auth.register.emailMissingAt');
    if (!email.split('@')[1]) return t('auth.register.emailMissingDomain');
    if (!isEmail(email)) return t('auth.register.emailInvalid');
    return '';
}
