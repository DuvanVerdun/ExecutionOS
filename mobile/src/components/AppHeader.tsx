import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { SettingsMenu } from '@/settings/SettingsMenu';
import { loadStreak, streakStore } from '@/streak/streak';
import { StreakCalendar } from '@/streak/StreakCalendar';
import { colors, fonts } from '@/theme';

/** Draw the row at the top of the screens: the wordmark, the streak and the settings. Touching the streak opens the consistency calendar. */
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
            <View style={styles.actions}>
                <Pressable accessibilityLabel={t('header.openStreak')} accessibilityRole="button" style={styles.streakButton} onPress={openCalendar}>
                    <Text style={styles.streak}>{`🔥 ${currentStreak ?? '—'}`}</Text>
                </Pressable>
                <SettingsMenu />
            </View>
            <StreakCalendar isOpen={isCalendarOpen} onClose={() => { setIsCalendarOpen(false); }} />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: colors.page
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    wordmark: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    streakButton: {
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
