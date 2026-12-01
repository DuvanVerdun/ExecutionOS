import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { formatAverageSessionTime, formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { DashboardData } from '@/types/dashboard';

/** Draw the four numbers of the period: time focused, sessions, days worked and the average session. */
export function SummaryCards({ summary }: { summary: DashboardData['summary'] }) {
    const t = useT();
    const cards = [
        { value: formatDurationHoursMinutes(summary.total_time_seconds), label: t('review.focused') },
        { value: String(summary.total_sessions), label: t('review.sessions') },
        { value: String(summary.days_worked), label: t('dashboard.daysWorked') },
        { value: summary.average_session_time_seconds === null ? '—' : formatAverageSessionTime(summary.average_session_time_seconds), label: t('review.averageSessionTime') }
    ];

    return (
        <View style={styles.grid}>
            {cards.map(/** Draw one number. */ (card) => (
                <View key={card.label} style={styles.card}>
                    <Text adjustsFontSizeToFit numberOfLines={1} style={styles.value}>{card.value}</Text>
                    <Text style={styles.label}>{card.label}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12
    },
    card: {
        flexGrow: 1,
        flexBasis: '45%',
        gap: 8,
        padding: 16,
        borderRadius: 16,
        backgroundColor: colors.surface
    },
    value: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 20
    }
});
