import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { messageStore } from '@/message';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';

/** Draw the message that floats over the screens. It draws nothing when there is none. */
export function FloatingMessage() {
    const { text, isSuccess } = useStore(messageStore);
    const insets = useSafeAreaInsets();
    if (text === '') return null;

    return (
        <Text
            accessibilityLiveRegion="polite"
            style={[styles.message, { top: insets.top + 12 }, isSuccess && styles.success]}
        >
            {text}
        </Text>
    );
}

const styles = StyleSheet.create({
    message: {
        position: 'absolute',
        left: 16,
        right: 16,
        padding: 16,
        borderRadius: 16,
        backgroundColor: colors.surface,
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 26,
        textAlign: 'center',
        overflow: 'hidden'
    },
    success: {
        color: colors.reward
    }
});
