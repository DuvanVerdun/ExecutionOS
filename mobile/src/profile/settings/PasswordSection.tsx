import { useState } from 'react';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { SettingsForm, SettingsHeading, SettingsStatus } from './SettingsParts';
import { changePassword, type PasswordField } from './settings';

/** The message about the last attempt: the field it is about, and the text. */
interface PasswordMessage {
    field: PasswordField;
    text: string;
}

/** Draw the form that changes the password: the current one, the new one, and the new one again. */
export function PasswordSection() {
    const t = useT();
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [message, setMessage] = useState<PasswordMessage | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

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
    async function handleSubmit(): Promise<void> {
        if (isSaving) return;
        setIsSaving(true);
        setMessage(null);
        setIsSaved(false);
        const outcome = await changePassword(current, next, confirmation);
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
        <SettingsForm>
            <SettingsHeading text={t('settings.passwordText')} title={t('settings.password')} />
            <AuthField
                autoComplete="current-password" error={errorOf('current')} isPassword label={t('settings.currentPassword')}
                value={current} onChangeText={(value) => { edit(setCurrent, value); }}
            />
            <AuthField
                autoComplete="new-password" error={errorOf('new')} hint={t('auth.register.passwordGuidance')} isPassword label={t('settings.newPassword')}
                value={next} onChangeText={(value) => { edit(setNext, value); }}
            />
            <AuthField
                autoComplete="new-password" error={errorOf('confirm')} isPassword label={t('settings.confirmPassword')}
                value={confirmation} onChangeText={(value) => { edit(setConfirmation, value); }}
            />
            <SettingsStatus isSuccess={isSaved} text={isSaved ? t('settings.passwordChanged') : errorOf('form')} />
            <Button disabled={isSaving} tone={isSaving ? 'quiet' : 'cta'} label={isSaving ? t('common.saving') : t('settings.changePassword')} onPress={() => { void handleSubmit(); }} />
        </SettingsForm>
    );
}
