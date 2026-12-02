import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { signOut } from '@/auth/session';
import { Button } from '@/components/Button';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { confirmAction } from '@/confirm';
import { useT, type TranslationKey } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import type { Account } from '@/types/social';
import { BlockedSection } from './BlockedSection';
import { FeedbackSection } from './FeedbackSection';
import { LanguageSection } from './LanguageSection';
import { PasswordSection } from './PasswordSection';
import { PrivacySection } from './PrivacySection';
import { SettingsError, SettingsSkeleton } from './SettingsParts';
import { loadAccount, selectSection } from './settings';
import { settingsStore, type SettingsSection } from './state';
import { UsernameSection } from './UsernameSection';

const SECTIONS = [
    { id: 'username', label: 'settings.username' },
    { id: 'password', label: 'settings.password' },
    { id: 'privacy', label: 'settings.privacy' },
    { id: 'blocked', label: 'settings.blocked' },
    { id: 'language', label: 'settings.language' },
    { id: 'feedback', label: 'settings.feedback' }
] as const satisfies readonly { id: SettingsSection; label: TranslationKey }[];

/** Draw what needs the account: placeholders while it loads, an error, or the content for the account. */
function AccountGate({ children }: { children: (account: Account) => ReactNode }) {
    const { account, accountLoad } = useStore(settingsStore);
    if (accountLoad === 'error') return <SettingsError onRetry={() => { void loadAccount(); }} />;
    if (accountLoad === 'loading' || account === null) return <SettingsSkeleton />;
    return children(account);
}

/** Draw the option that the user chose. */
function SectionBody({ section }: { section: SettingsSection }) {
    switch (section) {
        case 'username': return <AccountGate>{(account) => <UsernameSection account={account} />}</AccountGate>;
        case 'password': return <PasswordSection />;
        case 'privacy': return <AccountGate>{(account) => <PrivacySection isPrivate={account.is_private} />}</AccountGate>;
        case 'blocked': return <BlockedSection />;
        case 'language': return <LanguageSection />;
        case 'feedback': return <FeedbackSection />;
    }
}

/** Draw the list of options, and the button that signs the user out. */
function OptionList() {
    const t = useT();
    const [error, setError] = useState('');

    /** Ask before signing out. Then sign out, and say so when the server could not end the session. */
    async function handleLogout(): Promise<void> {
        if (!await confirmAction({ message: t('auth.logoutConfirm'), confirmLabel: t('header.logout') })) return;
        setError('');
        if (!await signOut()) setError(t('auth.logoutFailed'));
    }

    return (
        <View style={styles.list}>
            {SECTIONS.map(/** Draw the button of one option. */ (option) => (
                <Pressable key={option.id} accessibilityRole="button" style={styles.option} onPress={() => { selectSection(option.id); }}>
                    <Text style={styles.optionLabel}>{t(option.label)}</Text>
                    <ChevronRightIcon color={colors.text} />
                </Pressable>
            ))}
            <Button label={t('header.logout')} tone="outline" onPress={() => { void handleLogout(); }} />
            {error !== '' && <Text style={styles.error}>{error}</Text>}
        </View>
    );
}

/** Draw the settings: the list of options, and the content of the one that the user chose. */
export function SettingsPanel() {
    const t = useT();
    const { section } = useStore(settingsStore);

    return (
        <View accessibilityLabel={t('settings.title')} style={styles.panel}>
            {section === null ? <Text style={styles.title}>{t('settings.title')}</Text> : (
                <Pressable accessibilityLabel={t('settings.title')} accessibilityRole="button" style={styles.back} onPress={() => { selectSection(null); }}>
                    <ChevronLeftIcon color={colors.text} />
                    <Text style={styles.title}>{t('settings.title')}</Text>
                </Pressable>
            )}
            {section === null ? <OptionList /> : <SectionBody section={section} />}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        gap: 20,
        padding: 20,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24
    },
    back: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    list: {
        gap: 12
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    optionLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    }
});
