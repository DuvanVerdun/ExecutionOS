import { Pressable, StyleSheet, Text, type HostInstance } from 'react-native';
import { colors, fonts } from '@/theme';

interface TimeChipProps {
    label: string;
    isSelected: boolean;
    onPress?: () => void;
    ref?: (view: HostInstance | null) => void;
}

/** Draw the button of a focus time. The one in use is filled. */
export function TimeChip({ label, isSelected, onPress, ref }: TimeChipProps) {
    return (
        <Pressable ref={ref} accessibilityRole="button" accessibilityState={{ selected: isSelected }} style={[chipStyles.chip, isSelected && chipStyles.chipSelected]} onPress={onPress}>
            <Text numberOfLines={1} style={[chipStyles.label, isSelected && chipStyles.labelSelected]}>{label}</Text>
        </Pressable>
    );
}

export const chipStyles = StyleSheet.create({
    chip: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 44,
        paddingHorizontal: 7,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 22,
        backgroundColor: colors.surface
    },
    chipSelected: {
        borderColor: colors.text,
        backgroundColor: colors.text
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    labelSelected: {
        color: colors.page,
        fontFamily: fonts.semibold
    }
});
