import { StatCards } from '@/components/StatCards';
import { useT } from '@/i18n/i18n';
import { formatAverageSessionTime, formatDurationHoursMinutes } from '@/lib/durations';
import type { DashboardData } from '@/types/dashboard';

/** Draw the four numbers of the period: time focused, sessions, days worked and the average session. */
export function SummaryCards({ summary }: { summary: DashboardData['summary'] }) {
    const t = useT();
    return (
        <StatCards
            cards={[
                { value: formatDurationHoursMinutes(summary.total_time_seconds), label: t('review.focused') },
                { value: String(summary.total_sessions), label: t('review.sessions') },
                { value: String(summary.days_worked), label: t('dashboard.daysWorked') },
                {
                    value: summary.average_session_time_seconds === null ? '—' : formatAverageSessionTime(summary.average_session_time_seconds),
                    label: t('review.averageSessionTime')
                }
            ]}
        />
    );
}
