import { useState } from 'react';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import type { Account } from '@/types/social';
import { SettingsForm, SettingsHeading, SettingsStatus } from './SettingsParts';
import { changeUsername, formatUsernameChangeDay, isUsernameLocked, USERNAME_MAX_LENGTH } from './settings';

/** A message about the last attempt, and whether it is good news. */
interface FormMessage {
    text: string;
    isSuccess: boolean;
}

/** Draw the form that changes the username. It can change once every 30 days, and the form says when it can change again. */
export function UsernameSection({ account }: { account: Account }) {
    const t = useT();
    const [value, setValue] = useState(account.username);
    const [message, setMessage] = useState<FormMessage | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [openedAt] = useState(Date.now);
    const nextChangeAt = account.username_next_change_at;
    const isLocked = nextChangeAt !== null && isUsernameLocked(account, openedAt);

    /** Send the new username and show how it went. */
    async function handleSubmit(): Promise<void> {
        if (isSaving || isLocked) return;
        setIsSaving(true);
        setMessage(null);
        const outcome = await changeUsername(value);
        setIsSaving(false);
        if (outcome.kind === 'saved') setMessage({ text: t('settings.usernameSaved'), isSuccess: true });
        else setMessage({ text: outcome.message, isSuccess: false });
    }

    return (
        <SettingsForm>
            <SettingsHeading text={t('settings.usernameText')} title={t('settings.username')} />
            <AuthField
                autoComplete="username"
                error={message !== null && !message.isSuccess ? message.text : ''}
                hint={isLocked ? t('settings.usernameLocked', { date: formatUsernameChangeDay(nextChangeAt) }) : t('settings.usernameHint')}
                label={t('settings.username')}
                value={value}
                onChangeText={(next) => { setValue(next.slice(0, USERNAME_MAX_LENGTH + 1)); setMessage(null); }}
            />
            {message?.isSuccess === true && <SettingsStatus isSuccess text={message.text} />}
            <Button disabled={isSaving || isLocked} tone={isSaving || isLocked ? 'quiet' : 'cta'} label={isSaving ? t('common.saving') : t('common.save')} onPress={() => { void handleSubmit(); }} />
        </SettingsForm>
    );
}
