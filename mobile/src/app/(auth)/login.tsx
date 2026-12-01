import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, type TextInputInstance } from 'react-native';
import { login } from '@/auth/api';
import { setSignedIn } from '@/auth/state';
import { AuthField } from '@/components/AuthField';
import { AuthScreen } from '@/components/AuthScreen';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';

/** Draw the Login screen. */
export default function LoginScreen() {
    const t = useT();
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [identifierError, setIdentifierError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [generalError, setGeneralError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const passwordRef = useRef<TextInputInstance>(null);

    /** Validate the fields and submit the credentials. */
    async function handleLogin(): Promise<void> {
        if (isSubmitting) return;
        setGeneralError('');
        const identifierProblem = identifier ? '' : t('auth.login.identifierRequired');
        const passwordProblem = password ? '' : t('auth.login.passwordRequired');
        setIdentifierError(identifierProblem);
        setPasswordError(passwordProblem);
        if (identifierProblem || passwordProblem) return;
        setIsSubmitting(true);
        try {
            const result = await login(identifier, password);
            if (result.success) setSignedIn(result);
            else setGeneralError(result.status === 401 ? t('auth.login.wrongCredentials') : t('auth.login.failed'));
        } catch {
            setGeneralError(t('common.serverUnreachable'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthScreen title={t('auth.login.title')}>
            <AuthField
                label={t('auth.login.identifierLabel')} value={identifier} error={identifierError} autoComplete="username"
                returnKeyType="next" onSubmitEditing={() => { passwordRef.current?.focus(); }}
                onChangeText={(value) => { setIdentifier(value); setIdentifierError(''); setGeneralError(''); }}
            />
            <AuthField
                inputRef={passwordRef} isPassword label={t('auth.passwordLabel')} value={password} error={passwordError}
                autoComplete="current-password" returnKeyType="go" onSubmitEditing={() => { void handleLogin(); }}
                onChangeText={(value) => { setPassword(value); setPasswordError(''); setGeneralError(''); }}
            />
            {generalError !== '' && <Text style={styles.error}>{generalError}</Text>}
            <Button
                disabled={isSubmitting} label={isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
                onPress={() => { void handleLogin(); }}
            />
            <Pressable accessibilityRole="link" onPress={() => { router.replace('/register'); }}>
                <Text style={styles.switch}>{t('auth.login.switchToRegister')}</Text>
            </Pressable>
        </AuthScreen>
    );
}

const styles = StyleSheet.create({
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    switch: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        textAlign: 'center',
        textDecorationLine: 'underline'
    }
});
