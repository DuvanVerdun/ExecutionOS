import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { PencilIcon } from '@/components/icons';
import { Entering } from './Entering';
import { POP, type Timing } from './motion';
import { SharedPart } from './SharedPart';

const SHOW_PENCIL: Timing = { delay: 800, duration: 500, easing: POP };

interface ReviewMissionProps {
    mission: string;
    fontSize: number;
    isDisabled: boolean;
    /** False while Focus shows, where the pencil is out of sight. */
    isShown: boolean;
    /** Called with what the user wrote, when they leave the field. */
    onChange: (value: string) => void;
}

/** Draw the mission of the reviewed session, which is edited in place. Closing the keyboard keeps the change. The sides keep it centered, and a long mission takes their space. */
export function ReviewMission({ mission, fontSize, isDisabled, isShown, onChange }: ReviewMissionProps) {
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
            <View style={styles.side} />
            <SharedPart layer="review" part="mission" size={fontSize} style={styles.field}>
                <TextInput
                    ref={inputRef}
                    multiline
                    accessibilityLabel={t('session.edit')}
                    autoComplete="off"
                    editable={!isDisabled}
                    maxLength={50}
                    returnKeyType="done"
                    scrollEnabled={false}
                    style={[styles.input, { fontSize, lineHeight: fontSize * 1.3 }, isFocused && styles.inputFocused]}
                    submitBehavior="blurAndSubmit"
                    value={draft ?? mission}
                    onBlur={handleBlur}
                    onChangeText={(value) => { setDraft(value.replace(/\n/g, ' ')); }}
                    onFocus={() => { setIsFocused(true); }}
                />
            </SharedPart>
            <Entering from="below" isShown={isShown} style={[styles.side, styles.pencilSide]} timing={SHOW_PENCIL}>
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
            </Entering>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%'
    },
    side: {
        flexGrow: 1,
        flexBasis: 0
    },
    pencilSide: {
        alignItems: 'flex-start',
        minWidth: 32,
        paddingLeft: 8
    },
    field: {
        flexShrink: 1
    },
    input: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: 'transparent',
        borderRadius: 12,
        color: colors.white,
        fontFamily: fonts.semibold,
        textAlign: 'center'
    },
    inputFocused: {
        borderColor: colors.text
    },
    pencilDisabled: {
        opacity: 0.5
    }
});
