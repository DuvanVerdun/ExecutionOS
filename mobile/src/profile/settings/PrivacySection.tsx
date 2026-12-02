import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { SettingsChoices, SettingsForm, SettingsHeading, SettingsStatus } from './SettingsParts';
import { changePrivacy } from './settings';

/** Draw one choice of a group: a radio with its title and what it means. */
export function SettingsChoice({ title, text, isChecked, isDisabled = false, onChoose }: {
    title: string;
    text?: string;
    isChecked: boolean;
    isDisabled?: boolean;
    onChoose: () => void;
}) {
    return (
        <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: isChecked, disabled: isDisabled }}
            disabled={isDisabled}
            style={[styles.choice, isChecked && styles.choiceChecked]}
            onPress={onChoose}
        >
            <View style={[styles.radio, isChecked && styles.radioChecked]}>{isChecked && <View style={styles.radioDot} />}</View>
            <View style={styles.body}>
                <Text style={styles.title}>{title}</Text>
                {text !== undefined && <Text style={styles.text}>{text}</Text>}
            </View>
        </Pressable>
    );
}

/** Draw the choice between a public and a private account. A change is saved at once. */
export function PrivacySection({ isPrivate }: { isPrivate: boolean }) {
    const t = useT();
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ text: string; isSuccess: boolean } | null>(null);

    /** Save the choice and show how it went. */
    async function choose(nextIsPrivate: boolean): Promise<void> {
        if (isSaving || nextIsPrivate === isPrivate) return;
        setIsSaving(true);
        setMessage(null);
        const outcome = await changePrivacy(nextIsPrivate);
        setIsSaving(false);
        setMessage(outcome.kind === 'saved' ? { text: t('settings.privacySaved'), isSuccess: true } : { text: outcome.message, isSuccess: false });
    }

    return (
        <SettingsForm>
            <SettingsHeading text={t('settings.privacyText')} title={t('settings.privacyTitle')} />
            <SettingsChoices>
                <SettingsChoice isChecked={!isPrivate} isDisabled={isSaving} text={t('settings.publicText')} title={t('settings.public')} onChoose={() => { void choose(false); }} />
                <SettingsChoice isChecked={isPrivate} isDisabled={isSaving} text={t('settings.privateText')} title={t('settings.private')} onChoose={() => { void choose(true); }} />
            </SettingsChoices>
            <SettingsStatus isSuccess={message?.isSuccess === true} text={message?.text ?? ''} />
        </SettingsForm>
    );
}

const styles = StyleSheet.create({
    choice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16
    },
    choiceChecked: {
        borderColor: colors.text,
        backgroundColor: colors.surfaceSelected
    },
    radio: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 22,
        height: 22,
        marginTop: 2,
        borderWidth: 2,
        borderColor: colors.text,
        borderRadius: 11
    },
    radioChecked: {
        borderColor: colors.reward
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.reward
    },
    body: {
        flex: 1,
        gap: 4
    },
    title: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 18
    },
    text: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 21
    }
});
