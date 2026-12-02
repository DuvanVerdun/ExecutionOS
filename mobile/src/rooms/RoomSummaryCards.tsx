import type { ReactNode } from 'react';
import { StatCards } from '@/components/StatCards';
import { useT } from '@/i18n/i18n';
import { formatAverageSessionTime, formatDurationHoursMinutes } from '@/lib/durations';
import type { RoomSummary } from '@/types/rooms';

interface RoomSummaryCardsProps {
    /** The room's totals. Null shows dashes. */
    summary: RoomSummary | null;
    /** What goes under the average session time. */
    averageFooter?: ReactNode;
}

/** Draw the four summary cards of a room: time focused, sessions, people, and average session time. */
export function RoomSummaryCards({ summary, averageFooter }: RoomSummaryCardsProps) {
    const t = useT();
    return (
        <StatCards
            cards={[
                { value: summary ? formatDurationHoursMinutes(summary.total_time_seconds) : '—', label: t('review.focused') },
                { value: summary ? String(summary.total_sessions) : '—', label: t('review.sessions') },
                { value: summary ? String(summary.members_count) : '—', label: t('review.people') },
                {
                    value: summary ? formatAverageSessionTime(summary.average_session_time_seconds) : '—',
                    label: t('review.averageSessionTime'),
                    footer: averageFooter
                }
            ]}
        />
    );
}
