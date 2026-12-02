import { Modal, StyleSheet, Text, View } from 'react-native';
import { answerConfirm, confirmStore } from '@/confirm';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import { Button } from './Button';

/** Draw the window that asks the user to confirm. It is the only one in the app, and every confirmation uses it. */
export function ConfirmModal() {
    const t = useT();
    const { request } = useStore(confirmStore);

    return (
        <Modal animationType="fade" statusBarTranslucent transparent visible={request !== null} onRequestClose={() => { answerConfirm(false); }}>
            <View style={styles.overlay}>
                <View accessibilityRole="alert" style={styles.card}>
                    <View style={styles.text}>
                        <Text style={styles.message} textBreakStrategy="balanced">{request?.message}</Text>
                        {request?.details !== undefined && (
                            <View style={styles.details}>
                                {request.details.map(/** Draw one consequence. */ (detail) => <Text key={detail} style={styles.detail}>{detail}</Text>)}
                            </View>
                        )}
                    </View>
                    <View style={styles.actions}>
                        <View style={styles.action}>
                            <Button label={t('common.cancel')} tone="quiet" onPress={() => { answerConfirm(false); }} />
                        </View>
                        <View style={styles.action}>
                            <Button label={request?.confirmLabel ?? ''} onPress={() => { answerConfirm(true); }} />
                        </View>
                    </View>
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
        gap: 32,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surfaceSelected
    },
    text: {
        gap: 16
    },
    details: {
        gap: 8,
        padding: 16,
        borderRadius: 12,
        backgroundColor: colors.surface
    },
    detail: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 24
    },
    message: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24,
        lineHeight: 31
    },
    actions: {
        flexDirection: 'row',
        gap: 12
    },
    action: {
        flex: 1
    }
});
