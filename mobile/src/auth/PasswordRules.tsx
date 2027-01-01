import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useT } from '@/i18n/i18n';
import { getPasswordRules } from '@/lib/validation';
import { colors, fonts } from '@/theme';

/** Draw the password requirements. Each one is checked as soon as the password meets it, and the missing ones turn red when `isInvalid`. */
export function PasswordRules({ password, isInvalid }: { password: string; isInvalid: boolean }) {
    const t = useT();
    const missingColor = isInvalid ? colors.cta : colors.text;

    return (
        <View style={styles.rules}>
            {getPasswordRules(password).map(/** Draw one requirement. */ ({ key, isMet }) => (
                <View key={key} accessible accessibilityState={{ checked: isMet }} style={styles.rule}>
                    <Svg width={14} height={14} viewBox="0 0 14 14">
                        <Circle cx={7} cy={7} r={6.25} fill={isMet ? colors.reward : 'none'} stroke={isMet ? colors.reward : missingColor} strokeWidth={1.5} />
                        {isMet && <Path d="M4 7.3l2.1 2.1L10 5.2" fill="none" stroke={colors.page} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
                    </Svg>
                    <Text style={[styles.label, { color: isMet ? colors.white : missingColor }]}>{t(`auth.password.rule.${key}`)}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    rules: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 12,
        rowGap: 8,
        marginTop: 2
    },
    rule: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6
    },
    label: {
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 20
    }
});
