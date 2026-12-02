import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme';
import { CloseIcon } from './icons';

interface FormModalProps {
    title: string;
    closeLabel: string;
    /** True while the form saves. The window cannot be closed then. */
    isBusy?: boolean;
    onClose: () => void;
    children: ReactNode;
}

/**
 * Draw a window with a title, a close button and a form. It sits high on the screen, so the keyboard never covers it,
 * and a touch on a button works while the keyboard is open. A touch outside the window closes it.
 */
export function FormModal({ title, closeLabel, isBusy = false, onClose, children }: FormModalProps) {
    /** Close the window, unless the form is saving. */
    function close(): void {
        if (!isBusy) onClose();
    }

    return (
        <Modal animationType="fade" statusBarTranslucent transparent visible onRequestClose={close}>
            <ScrollView contentContainerStyle={styles.overlayContent} keyboardShouldPersistTaps="handled" style={styles.overlay}>
                <Pressable accessibilityLabel={closeLabel} style={StyleSheet.absoluteFill} onPress={close} />
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title} textBreakStrategy="balanced">{title}</Text>
                        <Pressable accessibilityLabel={closeLabel} accessibilityRole="button" disabled={isBusy} style={styles.close} onPress={onClose}>
                            <CloseIcon color={colors.text} />
                        </Pressable>
                    </View>
                    {children}
                </View>
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(11, 11, 11, 0.7)'
    },
    overlayContent: {
        padding: 16,
        paddingTop: 96
    },
    card: {
        gap: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surfaceSelected
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    title: {
        flexShrink: 1,
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 26
    },
    close: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 20,
        backgroundColor: colors.surface
    }
});
