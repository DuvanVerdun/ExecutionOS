import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Pulse } from '@/components/Pulse';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';

/** Draw the placeholders of a section that is loading. */
export function SettingsSkeleton() {
    const t = useT();
    return (
        <View accessibilityLabel={t('settings.loading')} accessibilityRole="progressbar" style={styles.skeleton}>
            <Pulse style={[styles.block, styles.title]} />
            <Pulse style={[styles.block, styles.field]} />
            <Pulse style={[styles.block, styles.field]} />
        </View>
    );
}

/** Draw the message of a section that could not load, with the button that tries again. */
export function SettingsError({ onRetry }: { onRetry: () => void }) {
    const t = useT();
    return (
        <View style={styles.message}>
            <Text style={styles.messageTitle}>{t('settings.loadFailed')}</Text>
            <Button label={t('common.retry')} tone="quiet" onPress={onRetry} />
        </View>
    );
}

/** Draw the title of a section and what it is for. */
export function SettingsHeading({ title, text }: { title: string; text: string }) {
    return (
        <View style={styles.heading}>
            <Text style={styles.headingTitle}>{title}</Text>
            <Text style={styles.headingText}>{text}</Text>
        </View>
    );
}

/** Draw a text under a form that says how the last attempt went. It is teal when it is good news and red otherwise. Without a text, it draws nothing. */
export function SettingsStatus({ text, isSuccess }: { text: string; isSuccess: boolean }) {
    if (text === '') return null;
    return <Text accessibilityLiveRegion="polite" style={[styles.status, isSuccess && styles.success]}>{text}</Text>;
}

/** Draw the parts of a section one under the other. */
export function SettingsForm({ children }: { children: ReactNode }) {
    return <View style={styles.form}>{children}</View>;
}

/** Draw the choices of a group, one under the other. */
export function SettingsChoices({ children }: { children: ReactNode }) {
    return <View accessibilityRole="radiogroup" style={styles.choices}>{children}</View>;
}

const styles = StyleSheet.create({
    choices: {
        gap: 12
    },
    skeleton: {
        gap: 16
    },
    block: {
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    title: {
        height: 40
    },
    field: {
        height: 56
    },
    message: {
        gap: 16,
        paddingVertical: 24
    },
    messageTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20,
        textAlign: 'center'
    },
    heading: {
        gap: 8
    },
    headingTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24
    },
    headingText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    form: {
        gap: 20
    },
    status: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    success: {
        color: colors.reward
    }
});
