import { useRef, useState, type SubmitEvent } from 'react';
import { useT } from '../i18n/i18n';
import { errorCode } from '../lib/errors';
import { useStore } from '../lib/store';
import { navigateTo } from '../shared/navigation';
import { login } from './api';
import { AuthField } from './AuthField';
import { AuthShell } from './AuthShell';
import { authFormStore } from './forms-state';
import { setAuthenticatedUser } from './identity';
import { getLoginProgress } from './progress';

/** Draw the Login screen. */
export function LoginScreen({ onSignedIn }: { onSignedIn: (from: 'login') => Promise<void> }) {
    const t = useT();
    const { loginEmail, loginPassword, loginError } = useStore(authFormStore);
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    /** Validate login fields and submit credentials with loading feedback. */
    async function handleLogin(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        if (isSubmitting) return;
        authFormStore.update({ loginError: '' });
        const missingEmail = !loginEmail;
        const missingPassword = !loginPassword;
        setEmailError(missingEmail ? t('auth.register.emailRequired') : '');
        setPasswordError(missingPassword ? t('auth.login.passwordRequired') : '');
        if (missingEmail || missingPassword) {
            (missingEmail ? emailRef : passwordRef).current?.focus();
            return;
        }
        setIsSubmitting(true);
        try {
            setAuthenticatedUser(await login(loginEmail, loginPassword));
            await onSignedIn('login');
        } catch (error) {
            const code = errorCode(error);
            if (code === 'auth/invalid-credential' || code === 'auth/invalid-email') authFormStore.update({ loginError: t('auth.login.wrongCredentials') });
            else if (code === 'auth/network-request-failed') authFormStore.update({ loginError: t('common.serverUnreachable') });
            else authFormStore.update({ loginError: t('auth.login.failed') });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthShell
            screen="login" title={t('auth.login.title')} progress={getLoginProgress(loginEmail, loginPassword)} isSubmitting={isSubmitting}
            footer={(
                <button
                    type="button" className="auth-switch-btn" id="login-switch-to-register-btn"
                    onClick={() => { authFormStore.update({ loginError: '' }); navigateTo('register', 'login'); }}
                >
                    <span className="auth-switch-action">{t('auth.login.switchToRegister')}</span>
                </button>
            )}
        >
            <form id="login-form" className="auth-form" noValidate aria-busy={isSubmitting ? true : undefined} onSubmit={(event) => { void handleLogin(event); }}>
                <AuthField
                    id="login-email-input" label={t('auth.login.emailLabel')} type="email" autoComplete="email"
                    containerClass="auth-input-container"
                    value={loginEmail}
                    onChange={(value) => { authFormStore.update({ loginEmail: value, loginError: '' }); setEmailError(''); }}
                    error={emailError} errorId="login-email-error-message"
                    describedBy="login-email-error-message" inputRef={emailRef}
                />
                <AuthField
                    id="login-password-input" label={t('auth.passwordLabel')} type="password" autoComplete="current-password"
                    containerClass="auth-input-container"
                    value={loginPassword}
                    onChange={(value) => { authFormStore.update({ loginPassword: value, loginError: '' }); setPasswordError(''); }}
                    error={passwordError} errorId="login-password-error-message"
                    describedBy="login-password-error-message" inputRef={passwordRef}
                />
                <p className="form-error-message" id="login-error-message" aria-live="polite">{loginError}</p>
                <button type="submit" className="auth-submit-btn" id="login-submit-btn" disabled={isSubmitting}>
                    {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
                </button>
            </form>
        </AuthShell>
    );
}
