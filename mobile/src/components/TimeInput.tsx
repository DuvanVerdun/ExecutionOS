import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputInstance } from 'react-native';
import { colors, fonts } from '@/theme';

interface TimeInputProps {
    label: string;
    /** The time as HH:MM. */
    value: string;
    onChange: (value: string) => void;
    isInvalid: boolean;
}

/** Turn the digits that were typed into a HH:MM time. Each digit comes in from the right, like on a kitchen timer. */
function toTimeInput(text: string): string {
    const digits = text.replace(/\D/g, '').slice(-4).padStart(4, '0');
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/**
 * Draw a time that is typed with the number keypad, as HH:MM.
 * The keys go to a hidden field, and the box shows the time they make. The phone never shows the keys on their own, so the time never jumps.
 */
export function TimeInput({ label, value, onChange, isInvalid }: TimeInputProps) {
    const inputRef = useRef<TextInputInstance>(null);
    const [isFocused, setIsFocused] = useState(false);

    return (
        <Pressable
            accessibilityLabel={label}
            accessibilityValue={{ text: value }}
            style={[styles.box, isFocused && styles.boxFocused, isInvalid && styles.boxInvalid]}
            onPress={() => { inputRef.current?.focus(); }}
        >
            <Text style={styles.time}>{value}</Text>
            <TextInput
                ref={inputRef}
                caretHidden
                keyboardType="number-pad"
                style={styles.keys}
                value={value.replace(':', '')}
                onBlur={() => { setIsFocused(false); }}
                onChangeText={(text) => { onChange(toTimeInput(text)); }}
                onFocus={() => { setIsFocused(true); }}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    box: {
        alignSelf: 'center',
        alignItems: 'center',
        minWidth: 140,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12
    },
    boxFocused: {
        borderColor: colors.text
    },
    boxInvalid: {
        borderColor: colors.cta
    },
    time: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20
    },
    keys: {
        position: 'absolute',
        width: 1,
        height: 1,
        opacity: 0
    }
});
