import { useState, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions, type ReturnKeyTypeOptions, type TextInputInstance } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { EyeIcon, EyeOffIcon } from './icons';

interface AuthFieldProps {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    /** What is wrong with the value. Empty when nothing is. */
    error: string;
    autoComplete: 'email' | 'username' | 'current-password' | 'new-password' | 'off';
    /** A hint shown under the field while there is no error. */
    hint?: string;
    isPassword?: boolean;
    /** True when the value is wrong and something else on the screen says why. */
    isInvalid?: boolean;
    /** Where the label goes when the field has focus or text: on its border, or to the top inside a taller field. */
    raisedLabel?: 'border' | 'inside';
    maxLength?: number;
    keyboardType?: KeyboardTypeOptions;
    returnKeyType?: ReturnKeyTypeOptions;
    onSubmitEditing?: () => void;
    inputRef?: RefObject<TextInputInstance | null>;
}

/** Draw a form field. Its label sits inside the field, and moves up when the field has focus or text. A label that is too long for the field gets smaller, and never goes under the eye of a password. */
export function AuthField({
    label, value, onChangeText, error, autoComplete, hint, isPassword = false, isInvalid = error !== '', raisedLabel = 'border', maxLength, keyboardType,
    returnKeyType, onSubmitEditing, inputRef
}: AuthFieldProps) {
    const t = useT();
    const [isFocused, setIsFocused] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const isLabelRaised = isFocused || value !== '';
    const isTall = raisedLabel === 'inside';

    return (
        <View style={styles.field}>
            <View style={[styles.box, isFocused && styles.boxFocused, isInvalid && styles.boxInvalid]}>
                <TextInput
                    ref={inputRef}
                    accessibilityLabel={label}
                    autoCapitalize="none"
                    autoComplete={autoComplete}
                    autoCorrect={false}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    returnKeyType={returnKeyType}
                    secureTextEntry={isPassword && !isVisible}
                    style={[styles.input, isTall && styles.inputTall, isPassword && styles.passwordInput]}
                    value={value}
                    onBlur={() => { setIsFocused(false); }}
                    onChangeText={onChangeText}
                    onFocus={() => { setIsFocused(true); }}
                    onSubmitEditing={onSubmitEditing}
                />
                <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                    numberOfLines={1}
                    pointerEvents="none"
                    style={[
                        styles.label,
                        isLabelRaised ? styles.labelRaised : styles.labelResting,
                        isTall && (isLabelRaised ? styles.labelRaisedInside : styles.labelRestingTall),
                        isPassword && !isLabelRaised && styles.labelBesideEye,
                        isInvalid && isFocused && !isTall && styles.labelInvalid
                    ]}
                >
                    {label}
                </Text>
                {isPassword && (
                    <Pressable
                        accessibilityLabel={isVisible ? t('auth.hidePassword') : t('auth.showPassword')}
                        accessibilityRole="button"
                        hitSlop={8}
                        style={styles.eye}
                        onPress={() => { setIsVisible(!isVisible); }}
                    >
                        {isVisible ? <EyeOffIcon color={colors.text} /> : <EyeIcon color={colors.text} />}
                    </Pressable>
                )}
            </View>
            {error !== '' ? <Text style={[styles.message, styles.error]}>{error}</Text> : hint !== undefined && <Text style={styles.message}>{hint}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    field: {
        gap: 6
    },
    box: {
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        backgroundColor: colors.surface
    },
    boxFocused: {
        borderColor: colors.text
    },
    boxInvalid: {
        borderColor: colors.cta
    },
    input: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20
    },
    inputTall: {
        height: 58,
        paddingTop: 22,
        paddingBottom: 4,
        paddingHorizontal: 20,
        color: colors.white,
        fontSize: 18
    },
    passwordInput: {
        paddingRight: 60
    },
    label: {
        position: 'absolute',
        left: 20,
        paddingHorizontal: 4,
        color: colors.text,
        fontFamily: fonts.regular
    },
    labelResting: {
        left: 20,
        fontSize: 20
    },
    labelBesideEye: {
        right: 56
    },
    labelRaised: {
        top: -11,
        backgroundColor: colors.surface,
        fontSize: 14
    },
    labelRestingTall: {
        left: 16,
        fontSize: 18
    },
    labelRaisedInside: {
        top: 6,
        left: 16,
        backgroundColor: 'transparent',
        fontSize: 13
    },
    labelInvalid: {
        color: colors.cta
    },
    eye: {
        position: 'absolute',
        right: 16
    },
    message: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    error: {
        color: colors.cta
    }
});
