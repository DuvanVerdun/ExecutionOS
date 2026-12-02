import { Modal, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import { handleCheckinConfirm } from './room-session';
import { roomSessionStore } from './room-session-state';

/** Draw the check-in window. It asks the user if they are still there, and it closes only when they say so. */
export function CheckinModal() {
    const t = useT();
    const { checkinOpen, checkinCountdown, isBusy } = useStore(roomSessionStore);

    return (
        <Modal animationType="fade" statusBarTranslucent transparent visible={checkinOpen} onRequestClose={() => undefined}>
            <View style={styles.overlay}>
                <View accessibilityRole="alert" style={styles.card}>
                    <Text style={styles.title}>{t('checkin.title')}</Text>
                    <Text accessibilityRole="timer" style={styles.countdown}>{checkinCountdown}</Text>
                    <Button disabled={isBusy} label={t('checkin.confirm')} onPress={() => { void handleCheckinConfirm(); }} />
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
        backgroundColor: 'rgba(11, 11, 11, 0.7)'
    },
    card: {
        gap: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surfaceSelected
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28,
        textAlign: 'center'
    },
    countdown: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 22,
        textAlign: 'center'
    }
});
