import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, type TextInputInstance } from 'react-native';
import { register } from '@/auth/api';
import { setSignedIn } from '@/auth/state';
import { AuthField } from '@/components/AuthField';
import { AuthScreen } from '@/components/AuthScreen';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { getEmailError, getPasswordError } from '@/lib/validation';
import { colors, fonts } from '@/theme';

type FieldName = 'email' | 'username' | 'password';

const NO_ERRORS: Record<FieldName, string> = { email: '', username: '', password: '' };

/** Draw the Register screen. */
export default function RegisterScreen() {
    const t = useT();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);
    const [generalError, setGeneralError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const usernameRef = useRef<TextInputInstance>(null);
    const passwordRef = useRef<TextInputInstance>(null);

    /** Clear the error of an edited field, and the general error. */
    function clearErrorsOf(field: FieldName): void {
        setFieldErrors({ ...fieldErrors, [field]: '' });
        setGeneralError('');
    }

    /** Validate the fields and submit the account creation. */
    async function handleRegister(): Promise<void> {
        if (isSubmitting) return;
        setGeneralError('');
        const errors: Record<FieldName, string> = {
            email: getEmailError(email),
            username: username ? '' : t('auth.register.usernameRequired'),
            password: getPasswordError(password)
        };
        setFieldErrors(errors);
        if (errors.email || errors.username || errors.password) return;
        setIsSubmitting(true);
        try {
            const result = await register(username, email, password);
            if (result.success) setSignedIn(result);
            else setGeneralError(result.status === 409 ? t('auth.register.alreadyInUse') : t('auth.register.failed'));
        } catch {
            setGeneralError(t('common.serverUnreachable'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthScreen title={t('auth.register.title')}>
            <AuthField
                label={t('auth.register.emailLabel')} value={email} error={fieldErrors.email} autoComplete="email"
                keyboardType="email-address" returnKeyType="next" onSubmitEditing={() => { usernameRef.current?.focus(); }}
                onChangeText={(value) => { setEmail(value); clearErrorsOf('email'); }}
            />
            <AuthField
                inputRef={usernameRef} label={t('auth.register.usernameLabel')} value={username} error={fieldErrors.username}
                autoComplete="username" returnKeyType="next" onSubmitEditing={() => { passwordRef.current?.focus(); }}
                onChangeText={(value) => { setUsername(value); clearErrorsOf('username'); }}
            />
            <AuthField
                inputRef={passwordRef} isPassword label={t('auth.passwordLabel')} value={password} error={fieldErrors.password}
                hint={t('auth.register.passwordGuidance')} autoComplete="new-password" returnKeyType="go"
                onSubmitEditing={() => { void handleRegister(); }}
                onChangeText={(value) => { setPassword(value); clearErrorsOf('password'); }}
            />
            {generalError !== '' && <Text style={styles.error}>{generalError}</Text>}
            <Button
                disabled={isSubmitting} label={isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}
                onPress={() => { void handleRegister(); }}
            />
            <Pressable accessibilityRole="link" onPress={() => { router.replace('/login'); }}>
                <Text style={styles.switch}>
                    {t('auth.register.switchPrompt')} <Text style={styles.switchAction}>{t('auth.register.switchToLogin')}</Text>
                </Text>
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
        textAlign: 'center'
    },
    switchAction: {
        textDecorationLine: 'underline'
    }
});
