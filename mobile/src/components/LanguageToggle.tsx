import { Pressable, StyleSheet, Text, View } from 'react-native';
import { languageStore, setLanguage, useT, type Language } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';

const OPTIONS = [
    { language: 'es', label: 'ES' },
    { language: 'en', label: 'EN' }
] as const satisfies readonly { language: Language; label: string }[];

/** Draw the switch between Spanish and English. */
export function LanguageToggle() {
    const t = useT();
    const { language } = useStore(languageStore);

    return (
        <View accessibilityLabel={t('settings.language')} accessibilityRole="radiogroup" style={styles.toggle}>
            {OPTIONS.map(/** Draw the button of one language. */ (option) => {
                const isSelected = option.language === language;
                return (
                    <Pressable
                        key={option.language}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: isSelected }}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => { void setLanguage(option.language); }}
                    >
                        <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    toggle: {
        flexDirection: 'row',
        padding: 3,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.page
    },
    option: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 34,
        height: 34,
        borderRadius: 17
    },
    optionSelected: {
        backgroundColor: colors.white
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 13
    },
    labelSelected: {
        color: colors.page
    }
});
