import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import { MemberRing } from './Avatar';

/** Draw the card that tells someone who came with a room link that a room is waiting. It does not name the room. */
export function InviteCard() {
    const t = useT();
    return (
        <View accessibilityRole="summary" style={styles.card}>
            <Text style={styles.label}>{t('auth.invite.label')}</Text>
            <View style={styles.row}>
                <Text style={styles.title}>{t('auth.invite.title')}</Text>
                <View accessibilityElementsHidden style={styles.rings}>
                    <MemberRing percentage={70} state="working" />
                    <MemberRing percentage={40} state="working" />
                    <MemberRing percentage={55} state="paused" />
                </View>
            </View>
            <Text style={styles.text}>{t('auth.invite.text')}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 8,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    label: {
        color: colors.reward,
        fontFamily: fonts.semibold,
        fontSize: 14
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    title: {
        flex: 1,
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    rings: {
        flexDirection: 'row',
        gap: 6
    },
    text: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    }
});
