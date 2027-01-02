import { StyleSheet } from 'react-native';
import { colors, fonts } from '@/theme';

/** The size of the mission, and the height of its lines, on Plan. */
export const PLAN_MISSION_SIZE = 22;
export const PLAN_MISSION_LINE = 28;

/** The size of the mission on Focus. */
export const FOCUS_MISSION_SIZE = 18;

/** The looks of Plan that its copy has too while it leaves. */
export const planStyles = StyleSheet.create({
    heading: {
        color: colors.white,
        fontFamily: fonts.bold,
        letterSpacing: -1.2
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: PLAN_MISSION_SIZE,
        lineHeight: PLAN_MISSION_LINE
    },
    startLabel: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20,
        textAlign: 'center'
    }
});

/** The looks of Focus that what flies there from Plan has too. */
export const focusStyles = StyleSheet.create({
    mission: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: FOCUS_MISSION_SIZE,
        lineHeight: 24,
        textAlign: 'center'
    },
    target: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    time: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontVariant: ['tabular-nums'],
        textAlign: 'center'
    },
    button: {
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.surface
    }
});
