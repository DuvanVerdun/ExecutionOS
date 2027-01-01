import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurBackground } from '@/components/BlurBackground';
import { HEADER_HEIGHT } from '@/header/bars';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { FlameIcon } from '@/streak/FlameIcon';
import { loadStreak, streakStore } from '@/streak/streak';
import { StreakCalendar } from '@/streak/StreakCalendar';
import { colors, fonts } from '@/theme';

/** Draw the bar at the top of the screens, over their content: the wordmark and the streak. Touching the streak opens the consistency calendar. */
export function AppHeader() {
    const t = useT();
    const insets = useSafeAreaInsets();
    const { currentStreak } = useStore(streakStore);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    /** Open the calendar, with fresh data. */
    function openCalendar(): void {
        void loadStreak();
        setIsCalendarOpen(true);
    }

    return (
        <View style={[styles.header, { height: insets.top + HEADER_HEIGHT, paddingTop: insets.top }]}>
            <BlurBackground surface="bar" />
            <Text style={styles.wordmark}>ExecutionOS</Text>
            <Pressable accessibilityLabel={t('header.openStreak')} accessibilityRole="button" style={styles.streakButton} onPress={openCalendar}>
                <FlameIcon />
                <Text style={styles.streak}>{currentStreak ?? '—'}</Text>
            </Pressable>
            <StreakCalendar isOpen={isCalendarOpen} onClose={() => { setIsCalendarOpen(false); }} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        position: 'absolute',
        top: 0,
        right: 0,
        left: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        overflow: 'hidden'
    },
    wordmark: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    streakButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12
    },
    streak: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 18
    }
});
