import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { register } from '@/auth/api';
import { AuthScreen } from '@/auth/AuthScreen';
import { PasswordRules } from '@/auth/PasswordRules';
import { getRegisterProgress } from '@/auth/progress';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { errorCode } from '@/lib/errors';
import { getEmailError, getPasswordError } from '@/lib/validation';
import { colors, fonts } from '@/theme';

type FieldName = 'email' | 'password';

const NO_ERRORS: Record<FieldName, string> = { email: '', password: '' };

/** Draw the Register screen. */
export default function RegisterScreen() {
    const t = useT();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);
    const [generalError, setGeneralError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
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
            password: getPasswordError(password)
        };
        setFieldErrors(errors);
        if (errors.password) AccessibilityInfo.announceForAccessibility(errors.password);
        if (errors.email || errors.password) return;
        setIsSubmitting(true);
        try {
            await register(email, password);
        } catch (error) {
            const code = errorCode(error);
            if (code === 'auth/network-request-failed') setGeneralError(t('common.serverUnreachable'));
            else setGeneralError(code === 'auth/email-already-in-use' ? t('auth.register.alreadyInUse') : t('auth.register.failed'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthScreen
            title={t('auth.register.title')} progress={getRegisterProgress(email, password)} isSubmitting={isSubmitting}
            footer={(
                <Pressable accessibilityRole="link" style={styles.switchArea} onPress={() => { router.replace('/login'); }}>
                    <Text style={styles.switch}>
                        {t('auth.register.switchPrompt')} <Text style={styles.switchAction}>{t('auth.register.switchToLogin')}</Text>
                    </Text>
                </Pressable>
            )}
        >
            <AuthField
                raisedLabel="inside" label={t('auth.register.emailLabel')} value={email} error={fieldErrors.email} autoComplete="email"
                keyboardType="email-address" returnKeyType="next" onSubmitEditing={() => { passwordRef.current?.focus(); }}
                onChangeText={(value) => { setEmail(value); clearErrorsOf('email'); }}
            />
            <AuthField
                inputRef={passwordRef} isPassword raisedLabel="inside" label={t('auth.passwordLabel')} value={password} error=""
                isInvalid={fieldErrors.password !== ''} autoComplete="new-password" returnKeyType="go"
                onSubmitEditing={() => { void handleRegister(); }}
                onChangeText={(value) => { setPassword(value); clearErrorsOf('password'); }}
            />
            <PasswordRules password={password} isInvalid={fieldErrors.password !== ''} />
            {generalError !== '' && <Text style={styles.error}>{generalError}</Text>}
            <View style={styles.submit}>
                <Button
                    disabled={isSubmitting} label={isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}
                    onPress={() => { void handleRegister(); }}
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
