import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View, type HostInstance } from 'react-native';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { FilterIcon } from './icons';

interface OptionMenuProps<Value extends string> {
    /** The name of the menu, for screen readers. */
    label: PlainTranslationKey;
    options: readonly { value: Value; label: PlainTranslationKey }[];
    selected: Value;
    onSelect: (value: Value) => void;
}

/** Where the menu hangs: under the button, and lined up with its right side. */
interface MenuPosition {
    top: number;
    right: number;
}

/** Draw a round filter button that opens a list of options under it, with the selected one marked. */
export function OptionMenu<Value extends string>({ label, options, selected, onSelect }: OptionMenuProps<Value>) {
    const t = useT();
    const { width: windowWidth } = useWindowDimensions();
    const buttonRef = useRef<HostInstance>(null);
    const [position, setPosition] = useState<MenuPosition | null>(null);

    /** Open the menu under the button. */
    function openMenu(): void {
        buttonRef.current?.measureInWindow((x, y, width, height) => {
            setPosition({ top: y + height + 8, right: windowWidth - (x + width) });
        });
    }

    return (
        <>
            <Pressable
                ref={buttonRef}
                accessibilityLabel={t(label)}
                accessibilityRole="button"
                accessibilityState={{ expanded: position !== null }}
                style={styles.button}
                onPress={openMenu}
            >
                <FilterIcon color={colors.text} />
            </Pressable>
            <Modal animationType="fade" statusBarTranslucent transparent visible={position !== null} onRequestClose={() => { setPosition(null); }}>
                <Pressable accessibilityLabel={t(label)} style={StyleSheet.absoluteFill} onPress={() => { setPosition(null); }} />
                {position !== null && (
                    <View accessibilityRole="menu" style={[styles.menu, position]}>
                        {options.map(/** Draw the button of one option. The selected one is marked. */ (option) => (
                            <Pressable
                                key={option.value}
                                accessibilityRole="menuitem"
                                accessibilityState={{ selected: option.value === selected }}
                                style={[styles.option, option.value === selected && styles.optionSelected]}
                                onPress={() => { setPosition(null); onSelect(option.value); }}
                            >
                                <Text style={[styles.optionLabel, option.value === selected && styles.optionLabelSelected]}>{t(option.label)}</Text>
                            </Pressable>
                        ))}
                    </View>
                )}
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 22,
        backgroundColor: colors.surface
    },
    menu: {
        position: 'absolute',
        gap: 8,
        padding: 8,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    option: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    optionSelected: {
        backgroundColor: colors.surfaceSelected
    },
    optionLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    optionLabelSelected: {
        color: colors.white
    }
});
