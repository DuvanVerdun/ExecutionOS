import { useRef, useState, type SubmitEvent } from 'react';
import { AuthField } from '../auth/AuthField';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useT } from '../i18n/i18n';
import { ModalHeader } from '../shared/ModalHeader';
import { ModalOverlay } from '../shared/ModalOverlay';
import { submitPasswordChange, type PasswordField } from './password';

/** The message about the last attempt: the field it is about, and the text. */
interface PasswordMessage {
    field: PasswordField;
    text: string;
}

/** Draw the modal that changes the password: the current one, the new one, and the new one again. */
export function PasswordModal({ onClose }: { onClose: () => void }) {
    const t = useT();
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [message, setMessage] = useState<PasswordMessage | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const currentRef = useRef<HTMLInputElement>(null);

    useDocumentEvent('keydown', /** Close the modal with Escape, unless it is saving. */ (event) => {
        if (event.key === 'Escape' && !isSaving) onClose();
    });

    /** Return the error of a field, or an empty text. */
    function errorOf(field: PasswordField): string {
        return message?.field === field ? message.text : '';
    }

    /** Edit a field, and forget the message about the last attempt. */
    function edit(setField: (value: string) => void, value: string): void {
        setField(value);
        setMessage(null);
        setIsSaved(false);
    }

    /** Send the new password and show how it went. */
    async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        if (isSaving) return;
        setIsSaving(true);
        setMessage(null);
        setIsSaved(false);
        const outcome = await submitPasswordChange(current, next, confirmation);
        setIsSaving(false);
        if (outcome.kind === 'error') {
            setMessage({ field: outcome.field, text: outcome.message });
            return;
        }
        setCurrent('');
        setNext('');
        setConfirmation('');
        setIsSaved(true);
    }

    return (
        <ModalOverlay id="password-overlay" canClose={!isSaving} onClose={onClose} initialFocusRef={currentRef}>
            <form
                id="password-form" className="modal-card" role="dialog" aria-modal="true" aria-labelledby="password-title" noValidate
                onSubmit={(event) => { void handleSubmit(event); }}
            >
                <ModalHeader id="password" title={t('settings.changePassword')} closeLabel={t('settings.close')} onClose={() => { if (!isSaving) onClose(); }} />
                <p className="modal-text">{t('settings.passwordText')}</p>
                <AuthField
                    id="settings-current-password" label={t('settings.currentPassword')} type="password" autoComplete="current-password"
                    containerClass="settings-input-container" value={current} onChange={(value) => { edit(setCurrent, value); }}
                    error={errorOf('current')} errorId="settings-current-password-error" describedBy="settings-current-password-error"
                    inputRef={currentRef}
                />
                <AuthField
                    id="settings-new-password" label={t('settings.newPassword')} type="password" autoComplete="new-password"
                    containerClass="settings-input-container" value={next} onChange={(value) => { edit(setNext, value); }}
                    error={errorOf('new')} errorId="settings-new-password-error" describedBy="settings-new-password-hint settings-new-password-error"
                    guidance={<p id="settings-new-password-hint" className="auth-password-guidance">{t('auth.register.passwordGuidance')}</p>}
                />
                <AuthField
                    id="settings-confirm-password" label={t('settings.confirmPassword')} type="password" autoComplete="new-password"
                    containerClass="settings-input-container" value={confirmation} onChange={(value) => { edit(setConfirmation, value); }}
                    error={errorOf('confirm')} errorId="settings-confirm-password-error" describedBy="settings-confirm-password-error"
                />
                <p className={isSaved ? 'modal-field-error form-error-message is-success' : 'modal-field-error form-error-message'} role="status" aria-live="polite">
                    {isSaved ? t('settings.passwordChanged') : errorOf('form')}
                </p>
                <button type="submit" className="modal-submit-btn" disabled={isSaving}>
                    {isSaving ? t('common.saving') : t('settings.changePassword')}
                </button>
            </form>
        </ModalOverlay>
    );
}
