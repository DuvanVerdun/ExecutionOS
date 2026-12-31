import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { signOut } from '@/auth/session';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { SettingsIcon } from '@/components/icons';
import { LanguageToggle } from '@/components/LanguageToggle';
import { confirmAction } from '@/confirm';
import { useT } from '@/i18n/i18n';
import { showMessage } from '@/message';
import { colors, fonts } from '@/theme';
import { PasswordModal } from './PasswordModal';

/** Draw the settings button of the header and its menu: language, password and logout. */
export function SettingsMenu() {
    const t = useT();
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    /** Ask before signing out. */
    async function handleLogout(): Promise<void> {
        if (!await confirmAction({ message: t('auth.logoutConfirm'), confirmLabel: t('header.logout') })) return;
        if (!await signOut()) showMessage(t('auth.logoutFailed'));
    }

    return (
        <>
            <DropdownMenu icon={<SettingsIcon color={colors.text} />} label="settings.title">
                {(close) => (
                    <>
                        <View style={styles.row}>
                            <Text style={styles.label}>{t('settings.language')}</Text>
                            <LanguageToggle />
                        </View>
                        <MenuItem label={t('settings.changePassword')} onPress={() => { close(); setIsChangingPassword(true); }} />
                        <MenuItem label={t('header.logout')} tone="danger" onPress={() => { close(); void handleLogout(); }} />
                    </>
                )}
            </DropdownMenu>
            {isChangingPassword && <PasswordModal onClose={() => { setIsChangingPassword(false); }} />}
        </>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        paddingVertical: 8,
        paddingLeft: 24,
        paddingRight: 8,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    }
});
