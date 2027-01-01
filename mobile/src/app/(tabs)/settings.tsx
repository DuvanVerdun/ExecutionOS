import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { signOut } from '@/auth/session';
import { useBarSpace } from '@/components/bars';
import { LanguageIcon } from '@/components/icons';
import { ScreenFrame } from '@/components/ScreenFrame';
import { confirmAction } from '@/confirm';
import { languageStore, setLanguage, useT, type Language } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { showMessage } from '@/message';
import { PasswordModal } from '@/settings/PasswordModal';
import { colors, fonts } from '@/theme';

/** The languages to choose from, each written in its own language. */
const LANGUAGE_OPTIONS = [
    { language: 'es', name: 'Español' },
    { language: 'en', name: 'English' }
] as const satisfies readonly { language: Language; name: string }[];

/** Draw the Settings screen: the language, the password and the logout. */
export default function SettingsScreen() {
    const t = useT();
    const space = useBarSpace();
    const { language } = useStore(languageStore);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    /** Ask before signing out. */
    async function handleLogout(): Promise<void> {
        if (!await confirmAction({ message: t('auth.logoutConfirm'), confirmLabel: t('header.logout') })) return;
        if (!await signOut()) showMessage(t('auth.logoutFailed'));
    }

    return (
        <ScreenFrame tab="settings">
            <ScrollView contentContainerStyle={[styles.content, { paddingTop: space.top + 16, paddingBottom: space.bottom + 16 }]}>
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.badge}>
                            <LanguageIcon color={colors.white} />
                        </View>
                        <Text style={styles.cardTitle}>{t('settings.language')}</Text>
                    </View>
                    <View accessibilityLabel={t('settings.language')} accessibilityRole="radiogroup" style={styles.options}>
                        {LANGUAGE_OPTIONS.map(/** Draw one language. */ (option) => {
                            const isSelected = option.language === language;
                            return (
                                <Pressable
                                    key={option.language}
                                    accessibilityRole="radio"
                                    accessibilityState={{ checked: isSelected }}
                                    style={[styles.option, isSelected && styles.optionSelected]}
                                    onPress={() => { void setLanguage(option.language); }}
                                >
                                    <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.name}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.card}>
                    <Pressable accessibilityRole="button" style={styles.action} onPress={() => { setIsChangingPassword(true); }}>
                        <Text style={styles.label}>{t('settings.changePassword')}</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" style={styles.action} onPress={() => { void handleLogout(); }}>
                        <Text style={[styles.label, styles.labelDanger]}>{t('header.logout')}</Text>
                    </Pressable>
                </View>
            </ScrollView>
            {isChangingPassword && <PasswordModal onClose={() => { setIsChangingPassword(false); }} />}
        </ScreenFrame>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: 16,
        paddingHorizontal: 16
    },
    card: {
        gap: 8,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8
    },
    badge: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.surfaceSelected
    },
    cardTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    options: {
        flexDirection: 'row',
        gap: 8
    },
    option: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    optionSelected: {
        borderColor: colors.white,
        backgroundColor: colors.surfaceSelected
    },
    action: {
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: colors.page
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    labelSelected: {
        color: colors.white
    },
    labelDanger: {
        color: colors.cta
    }
});
