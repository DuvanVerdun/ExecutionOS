import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { SessionCategory } from '@/types/session';

const CATEGORIES: readonly SessionCategory[] = ['shallow', 'deep'];

interface CategoryPickerProps {
    category: SessionCategory;
    onChange: (category: SessionCategory) => void;
}

/** Draw the choice between shallow and deep work. */
export function CategoryPicker({ category, onChange }: CategoryPickerProps) {
    const t = useT();
    return (
        <View accessibilityLabel={t('category.label')} accessibilityRole="radiogroup" style={styles.picker}>
            {CATEGORIES.map(/** Draw the button of one category. */ (option) => {
                const isSelected = option === category;
                return (
                    <Pressable
                        key={option}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: isSelected }}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => { onChange(option); }}
                    >
                        <Text style={[styles.label, isSelected && styles.labelSelected]}>{t(`category.${option}`)}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    picker: {
        flexDirection: 'row',
        padding: 4,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12
    },
    option: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 8
    },
    optionSelected: {
        backgroundColor: colors.border
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20
    },
    labelSelected: {
        color: colors.white
    }
});
