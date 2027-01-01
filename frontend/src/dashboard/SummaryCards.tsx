import { useT } from '../i18n/i18n';
import { formatAverageTime, formatDurationHoursMinutes } from '../lib/durations';
import type { DashboardData } from '../types/dashboard';

/** Draw the four numbers of the period: time focused, sessions, days worked and the average time of a day. */
export function SummaryCards({ summary }: { summary: DashboardData['summary'] }) {
    const t = useT();
    const cards = [
        { id: 'dashboard-total-time-display', value: formatDurationHoursMinutes(summary.totalTimeSeconds), label: t('review.focused') },
        { id: 'dashboard-amount-of-sessions-display', value: String(summary.totalSessions), label: t('review.sessions') },
        { id: 'dashboard-days-worked-display', value: String(summary.daysWorked), label: t('dashboard.daysWorked') },
        {
            id: 'dashboard-average-day-time-display',
            value: summary.averageDayTimeSeconds === null ? '—' : formatAverageTime(summary.averageDayTimeSeconds),
            label: t('dashboard.averageDayTime')
        }
    ];

    return (
        <section id="dashboard-summary-container" className="dashboard-weekly-stats-container">
            <div className="dashboard-summary-grid">
                {cards.map(/** Draw one number and what it counts. */ ({ id, value, label }) => (
                    <div key={id} className="dashboard-summary-card">
                        <p id={id} className="dashboard-summary-value">{value}</p>
                        <p className="dashboard-summary-label">{label}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
