import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { loadStreak, streakStore } from '@/streak/streak';
import { StreakCalendar } from '@/streak/StreakCalendar';
import { colors, fonts } from '@/theme';

/** Draw the pill at the top of the screens: the wordmark, and the streak. Touching the streak opens the consistency calendar. */
export function AppHeader() {
    const t = useT();
    const { currentStreak } = useStore(streakStore);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    /** Open the calendar, with fresh data. */
    function openCalendar(): void {
        void loadStreak();
        setIsCalendarOpen(true);
    }

    return (
        <View style={styles.header}>
            <Text style={styles.wordmark}>ExecutionOS</Text>
            <Pressable accessibilityLabel={t('header.openStreak')} accessibilityRole="button" onPress={openCalendar}>
                <Text style={styles.streak}>{`🔥 ${currentStreak ?? '—'}`}</Text>
            </Pressable>
            <StreakCalendar isOpen={isCalendarOpen} onClose={() => { setIsCalendarOpen(false); }} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 56,
        marginHorizontal: 16,
        marginTop: 12,
        paddingHorizontal: 28,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.surface
    },
    wordmark: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    streak: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 18
    }
});
