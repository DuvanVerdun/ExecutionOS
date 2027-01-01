import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { PencilIcon } from '@/components/icons';

interface ReviewMissionProps {
    mission: string;
    isDisabled: boolean;
    /** Called with what the user wrote, when they leave the field. */
    onChange: (value: string) => void;
}

/** Draw the mission of the reviewed session, which is edited in place. Closing the keyboard keeps the change. */
export function ReviewMission({ mission, isDisabled, onChange }: ReviewMissionProps) {
    const t = useT();
    const inputRef = useRef<TextInputInstance>(null);
    const [draft, setDraft] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        const subscription = Keyboard.addListener('keyboardDidHide', /** Leave the field too: the back button of Android only hides the keyboard. */ () => {
            inputRef.current?.blur();
        });
        return () => { subscription.remove(); };
    }, []);

    /** Hand over the draft, if there is one. */
    function handleBlur(): void {
        setIsFocused(false);
        if (draft === null) return;
        setDraft(null);
        onChange(draft);
    }

    return (
        <View style={styles.row}>
            <TextInput
                ref={inputRef}
                multiline
                accessibilityLabel={t('session.edit')}
                autoComplete="off"
                editable={!isDisabled}
                maxLength={50}
                returnKeyType="done"
                scrollEnabled={false}
                style={[styles.input, isFocused && styles.inputFocused]}
                submitBehavior="blurAndSubmit"
                value={draft ?? mission}
                onBlur={handleBlur}
                onChangeText={(value) => { setDraft(value.replace(/\n/g, ' ')); }}
                onFocus={() => { setIsFocused(true); }}
            />
            <Pressable
                accessibilityLabel={t('session.edit')}
                accessibilityRole="button"
                disabled={isDisabled}
                hitSlop={12}
                style={isDisabled && styles.pencilDisabled}
                onPress={() => { inputRef.current?.focus(); }}
            >
                <PencilIcon color={colors.text} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        width: '100%'
    },
    input: {
        flexShrink: 1,
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: 'transparent',
        borderRadius: 12,
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 24,
        lineHeight: 30,
        textAlign: 'center'
    },
    inputFocused: {
        borderColor: colors.text
    },
    pencilDisabled: {
        opacity: 0.5
    }
});
