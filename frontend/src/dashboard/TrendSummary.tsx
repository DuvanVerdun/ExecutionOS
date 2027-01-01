import { useT } from '../i18n/i18n';
import { formatMonthAndYear, formatShortDate, parseLocalDate } from '../lib/dates';
import { formatDurationHoursMinutes } from '../lib/durations';
import type { DashboardMetric, DashboardPeriod, TrendBucket } from '../types/dashboard';

interface TrendSummaryProps {
    bucket: TrendBucket;
    period: DashboardPeriod;
    metric: DashboardMetric;
}

/** Draw what the summary card of a chart point says: its date, and what the selected metric holds there. */
export function TrendSummary({ bucket, period, metric }: TrendSummaryProps) {
    const t = useT();
    const date = parseLocalDate(bucket.bucketStart);
    const sessions = bucket.totalSessions === 1 ? t('streak.sessionsOne') : t('streak.sessionsOther', { count: bucket.totalSessions });
    const focused = t('session.focused', { time: formatDurationHoursMinutes(bucket.totalTimeSeconds) });
    let detail: string;
    if (bucket.isRestDay) {
        detail = t('streak.tip.rest');
    } else if (metric === 'time') {
        detail = bucket.totalSessions > 0 ? `${sessions} · ${focused}` : focused;
    } else if (metric === 'completion') {
        detail = t('dashboard.completionSummary', { percent: Math.round(bucket.averageCompletionPercentage ?? 0) });
    } else {
        detail = bucket.totalSessions > 0 ? sessions : t('streak.noSessions');
    }
    return (
        <>
            <p>{period === 'week' || period === 'month' ? formatShortDate(date) : formatMonthAndYear(date)}</p>
            <p className="streak-day-summary-detail">{detail}</p>
        </>
    );
}
