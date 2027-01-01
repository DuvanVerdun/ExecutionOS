import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { login } from '@/auth/api';
import { AuthScreen } from '@/auth/AuthScreen';
import { getLoginProgress } from '@/auth/progress';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { errorCode } from '@/lib/errors';
import { colors, fonts } from '@/theme';

/** Draw the Login screen. */
export default function LoginScreen() {
    const t = useT();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [generalError, setGeneralError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const passwordRef = useRef<TextInputInstance>(null);

    /** Validate the fields and submit the credentials. */
    async function handleLogin(): Promise<void> {
        if (isSubmitting) return;
        setGeneralError('');
        const emailProblem = email.trim() ? '' : t('auth.register.emailRequired');
        const passwordProblem = password ? '' : t('auth.login.passwordRequired');
        setEmailError(emailProblem);
        setPasswordError(passwordProblem);
        if (emailProblem || passwordProblem) return;
        setIsSubmitting(true);
        try {
            await login(email, password);
        } catch (error) {
            const code = errorCode(error);
            if (code === 'auth/network-request-failed') setGeneralError(t('common.serverUnreachable'));
            else setGeneralError(code === 'auth/invalid-credential' || code === 'auth/invalid-email' ? t('auth.login.wrongCredentials') : t('auth.login.failed'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthScreen
            title={t('auth.login.title')} progress={getLoginProgress(email, password)} isSubmitting={isSubmitting}
            footer={(
                <Pressable accessibilityRole="link" style={styles.switchArea} onPress={() => { router.replace('/register'); }}>
                    <Text style={[styles.switch, styles.switchAction]}>{t('auth.login.switchToRegister')}</Text>
                </Pressable>
            )}
        >
            <AuthField
                raisedLabel="inside" label={t('auth.login.emailLabel')} value={email} error={emailError} autoComplete="email"
                keyboardType="email-address" returnKeyType="next" onSubmitEditing={() => { passwordRef.current?.focus(); }}
                onChangeText={(value) => { setEmail(value); setEmailError(''); setGeneralError(''); }}
            />
            <AuthField
                inputRef={passwordRef} isPassword raisedLabel="inside" label={t('auth.passwordLabel')} value={password} error={passwordError}
                autoComplete="current-password" returnKeyType="go" onSubmitEditing={() => { void handleLogin(); }}
                onChangeText={(value) => { setPassword(value); setPasswordError(''); setGeneralError(''); }}
            />
            {generalError !== '' && <Text style={styles.error}>{generalError}</Text>}
            <View style={styles.submit}>
                <Button
                    disabled={isSubmitting} label={isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
                    onPress={() => { void handleLogin(); }}
                />
            </View>
        </AuthScreen>
    );
}

const styles = StyleSheet.create({
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 20
    },
    submit: {
        marginTop: 8
    },
    switchArea: {
        justifyContent: 'center',
        minHeight: 44
    },
    switch: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 17,
        textAlign: 'center'
    },
    switchAction: {
        color: colors.white,
        textDecorationLine: 'underline'
    }
});
