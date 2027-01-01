import { useRef, useState, type SubmitEvent } from 'react';
import { useT } from '../i18n/i18n';
import { errorCode } from '../lib/errors';
import { getPasswordError } from '../lib/validation';
import { useStore } from '../lib/store';
import { navigateTo } from '../shared/navigation';
import { register } from './api';
import { AuthField } from './AuthField';
import { AuthShell } from './AuthShell';
import { authFormStore } from './forms-state';
import { setAuthenticatedUser } from './identity';

type FieldName = 'email' | 'password';

const NO_ERRORS: Record<FieldName, string> = { email: '', password: '' };

/** Draw the Register screen. */
export function RegisterScreen({ onSignedIn }: { onSignedIn: (from: 'register') => Promise<void> }) {
    const t = useT();
    const { registerEmail, registerPassword } = useStore(authFormStore);
    const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);
    const [generalError, setGeneralError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    /** Clear the error of an edited field, and the general error. */
    function clearErrorsOf(field: FieldName): void {
        setFieldErrors({ ...fieldErrors, [field]: '' });
        setGeneralError('');
    }

    /** Validate registration fields and submit account creation with loading feedback. */
    async function handleRegister(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        if (isSubmitting) return;
        setGeneralError('');
        const errors = { ...NO_ERRORS };
        const email = registerEmail;
        if (!email) errors.email = t('auth.register.emailRequired');
        else if (!email.includes('@')) errors.email = t('auth.register.emailMissingAt');
        else if (!email.split('@')[1]) errors.email = t('auth.register.emailMissingDomain');
        else if (emailRef.current?.validity.typeMismatch) errors.email = t('auth.register.emailInvalid');
        const passwordError = getPasswordError(registerPassword);
        if (passwordError) errors.password = passwordError;
        setFieldErrors(errors);
        const firstInvalid = errors.email ? emailRef : errors.password ? passwordRef : null;
        if (firstInvalid) {
            firstInvalid.current?.focus();
            return;
        }
        setIsSubmitting(true);
        try {
            setAuthenticatedUser(await register(email, registerPassword));
            await onSignedIn('register');
        } catch (error) {
            const code = errorCode(error);
            if (code === 'auth/email-already-in-use') setGeneralError(t('auth.register.alreadyInUse'));
            else if (code === 'auth/network-request-failed') setGeneralError(t('common.serverUnreachable'));
            else setGeneralError(t('auth.register.failed'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthShell screen="register">
            <div className="register-card">
                <h2 className="card-header">{t('auth.register.title')}</h2>

                <form id="register-form" noValidate aria-busy={isSubmitting ? true : undefined} onSubmit={(event) => { void handleRegister(event); }}>
                    <AuthField
                        id="register-email-input" label={t('auth.register.emailLabel')} type="email" autoComplete="email"
                        containerClass="register-email-input-container"
                        value={registerEmail}
                        onChange={(value) => { authFormStore.update({ registerEmail: value }); clearErrorsOf('email'); }}
                        error={fieldErrors.email} errorId="register-email-error-message"
                        describedBy="register-email-error-message" inputRef={emailRef}
                    />
                    <AuthField
                        id="register-password-input" label={t('auth.passwordLabel')} type="password" autoComplete="new-password"
                        containerClass="register-password-input-container"
                        value={registerPassword}
                        onChange={(value) => { authFormStore.update({ registerPassword: value }); clearErrorsOf('password'); }}
                        error={fieldErrors.password} errorId="register-password-error-message"
                        describedBy="register-password-guidance register-password-error-message" inputRef={passwordRef}
                        guidance={<p className="auth-password-guidance" id="register-password-guidance">{t('auth.register.passwordGuidance')}</p>}
                    />
                    <div className="register-error-and-button-container">
                        <p className="form-error-message auth-general-error" id="register-error-message" aria-live="polite">{generalError}</p>
                        <button type="submit" className="cta-button" id="register-submit-btn" disabled={isSubmitting}>
                            {isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}
                        </button>
                        <div className="switch-btn-container">
                            <button type="button" className="switch-btn" id="register-switch-to-login-btn" onClick={() => { navigateTo('login', 'register'); }}>
                                <span>{t('auth.register.switchPrompt')}</span> <span className="auth-switch-action">{t('auth.register.switchToLogin')}</span>
                            </button>
                        </div>
                    </div>
                </form>

            </div>
        </AuthShell>
    );
}
