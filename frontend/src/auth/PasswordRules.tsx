import { useT } from '../i18n/i18n';
import { getPasswordRules } from '../lib/validation';

/** Draw the password requirements. Each one is checked as soon as the password meets it, and the missing ones turn red when `isInvalid`. */
export function PasswordRules({ id, password, isInvalid }: { id: string; password: string; isInvalid: boolean }) {
    const t = useT();
    return (
        <ul id={id} className={isInvalid ? 'auth-rules is-invalid' : 'auth-rules'}>
            {getPasswordRules(password).map(/** Draw one requirement. */ ({ key, isMet }) => (
                <li key={key} className={isMet ? 'auth-rule is-met' : 'auth-rule'}>
                    <svg viewBox="0 0 14 14" aria-hidden="true">
                        <circle cx="7" cy="7" r="6.25" />
                        {isMet && <path d="M4 7.3l2.1 2.1L10 5.2" />}
                    </svg>
                    {t(`auth.password.rule.${key}`)}
                </li>
            ))}
        </ul>
    );
}
