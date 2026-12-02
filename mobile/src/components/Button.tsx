import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '@/theme';

interface ButtonProps {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    /** `cta` is the red button of the main action, `reward` the teal one that finishes work, `rewardOutline` its outline, `light` the white one, `outline` the red outline, and `quiet` the gray one. */
    tone?: 'cta' | 'reward' | 'rewardOutline' | 'light' | 'outline' | 'quiet';
}

/** Draw a button. Its label stays on one line, and gets smaller when the button is too narrow for it. */
export function Button({ label, onPress, disabled = false, tone = 'cta' }: ButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [styles.button, buttonStyles[tone], (pressed || disabled) && styles.dimmed]}
        >
            <Text adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={[styles.label, labelStyles[tone]]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12
    },
    dimmed: {
        opacity: 0.7
    },
    label: {
        fontFamily: fonts.bold,
        fontSize: 20
    }
});

const buttonStyles = StyleSheet.create({
    cta: { backgroundColor: colors.cta },
    reward: { backgroundColor: colors.reward },
    rewardOutline: { borderWidth: 1, borderColor: colors.reward },
    light: { backgroundColor: colors.white },
    outline: { borderWidth: 1, borderColor: colors.cta },
    quiet: { borderWidth: 1, borderColor: colors.border }
});

const labelStyles = StyleSheet.create({
    cta: { color: colors.white },
    reward: { color: colors.page },
    rewardOutline: { color: colors.reward },
    light: { color: colors.page },
    outline: { color: colors.cta },
    quiet: { color: colors.text }
});
