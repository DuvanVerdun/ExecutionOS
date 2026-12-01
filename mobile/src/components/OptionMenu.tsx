import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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

/** Draw a round filter button that opens a list of options, with the selected one marked. */
export function OptionMenu<Value extends string>({ label, options, selected, onSelect }: OptionMenuProps<Value>) {
    const t = useT();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Pressable
                accessibilityLabel={t(label)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                style={styles.button}
                onPress={() => { setIsOpen(true); }}
            >
                <FilterIcon color={colors.text} />
            </Pressable>
            <Modal animationType="fade" transparent visible={isOpen} onRequestClose={() => { setIsOpen(false); }}>
                <Pressable accessibilityLabel={t(label)} style={styles.overlay} onPress={() => { setIsOpen(false); }}>
                    <View accessibilityRole="menu" style={styles.menu}>
                        {options.map(/** Draw the button of one option. The selected one is marked. */ (option) => (
                            <Pressable
                                key={option.value}
                                accessibilityRole="menuitem"
                                accessibilityState={{ selected: option.value === selected }}
                                style={[styles.option, option.value === selected && styles.optionSelected]}
                                onPress={() => { setIsOpen(false); onSelect(option.value); }}
                            >
                                <Text style={[styles.optionLabel, option.value === selected && styles.optionLabelSelected]}>{t(option.label)}</Text>
                            </Pressable>
                        ))}
                    </View>
                </Pressable>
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
    overlay: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'rgba(11, 11, 11, 0.7)'
    },
    menu: {
        gap: 8,
        width: '100%',
        maxWidth: 360,
        padding: 8,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    option: {
        padding: 16,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    optionSelected: {
        backgroundColor: colors.surfaceSelected
    },
    optionLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20,
        textAlign: 'center'
    },
    optionLabelSelected: {
        color: colors.white
    }
});
