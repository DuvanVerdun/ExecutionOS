import { useEffect } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Button } from '@/components/Button';
import { clearFeedbackMessage, feedbackStore, sendFeedback, setFeedbackDraft } from '@/feedback/feedback';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import { SettingsForm, SettingsHeading, SettingsStatus } from './SettingsParts';

/** Draw the form that sends feedback. What is written stays while the user visits other options. */
export function FeedbackSection() {
    const t = useT();
    const { draft, isSending, message, messageIsSuccess, isInvalid } = useStore(feedbackStore);

    useEffect(() => {
        clearFeedbackMessage();
    }, []);

    return (
        <SettingsForm>
            <SettingsHeading text={t('settings.feedbackText')} title={t('settings.feedback')} />
            <TextInput
                accessibilityLabel={t('feedback.inputLabel')}
                editable={!isSending}
                maxLength={2000}
                multiline
                placeholder={t('feedback.inputLabel')}
                placeholderTextColor={colors.text}
                style={[styles.input, isInvalid && styles.inputInvalid]}
                textAlignVertical="top"
                value={draft}
                onChangeText={setFeedbackDraft}
            />
            <SettingsStatus isSuccess={messageIsSuccess} text={message} />
            <Button disabled={isSending} tone={isSending ? 'quiet' : 'cta'} label={isSending ? t('feedback.sending') : t('feedback.send')} onPress={() => { void sendFeedback(); }} />
        </SettingsForm>
    );
}

const styles = StyleSheet.create({
    input: {
        minHeight: 140,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    inputInvalid: {
        borderColor: colors.cta
    }
});
