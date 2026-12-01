import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from '@/auth/session';
import { authStore } from '@/auth/state';
import { Button } from '@/components/Button';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';

/** Draw the Settings screen: who is signed in, the language, and the way to sign out. */
export default function SettingsScreen() {
    const t = useT();
    const { username } = useStore(authStore);
    const [error, setError] = useState('');

    /** Sign out, and say so when the server could not end the session. */
    async function handleLogout(): Promise<void> {
        setError('');
        if (!await signOut()) setError(t('auth.logoutFailed'));
    }

    /** Ask before signing out. */
    function confirmLogout(): void {
        Alert.alert(t('auth.logoutConfirm'), undefined, [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('header.logout'), style: 'destructive', onPress: () => { void handleLogout(); } }
        ]);
    }

    return (
        <SafeAreaView style={styles.screen}>
            <Text style={styles.title}>{t('settings.title')}</Text>
            <View style={styles.row}>
                <Text style={styles.label}>{t('settings.username')}</Text>
                <Text style={styles.value}>{username}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.label}>{t('settings.language')}</Text>
                <LanguageToggle />
            </View>
            <Button label={t('header.logout')} tone="outline" onPress={confirmLogout} />
            {error !== '' && <Text style={styles.error}>{error}</Text>}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        gap: 16,
        padding: 24,
        backgroundColor: colors.page
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 32
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderRadius: 16,
        backgroundColor: colors.surface
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    value: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 18
    },
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    }
});
