import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { restoreSession } from '@/auth/session';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { Button } from './Button';

/** Draw the screen of an app that could not reach the backend when it opened, with the button that tries again. */
export function Unreachable() {
    const t = useT();
    return (
        <SafeAreaView style={styles.screen}>
            <Text style={styles.message}>{t('common.serverUnreachable')}</Text>
            <Button label={t('common.retry')} onPress={() => { void restoreSession(); }} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        justifyContent: 'center',
        gap: 24,
        padding: 24,
        backgroundColor: colors.page
    },
    message: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 20,
        textAlign: 'center'
    }
});
