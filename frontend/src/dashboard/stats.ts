import { addDays, formatLocalDate, getDaysInMonth, normalizePeriodAnchor, parseLocalDate, shiftPeriodAnchor } from '../lib/dates';
import { calculateStreakStates, getWorkDays } from '../streak/calculate';
import type { DashboardData, DashboardPeriod, TrendBucket } from '../types/dashboard';
import type { DailySummary, HistoryCursor, HistoryPage, HistorySession, SessionRecord } from '../types/session';

/** The sessions of one page of the history. */
export const PAGE_SIZE = 20;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/** The first and last day of a period. An all-time period has no start. */
interface Bounds {
    start: string | null;
    end: string;
}

/** Return the days that a period covers. An all-time period ends on the anchor date. */
function getPeriodBounds(period: DashboardPeriod, anchorDate: string): Bounds {
    if (period === 'all_time') return { start: null, end: anchorDate };
    const start = normalizePeriodAnchor(period, anchorDate);
    const nextStart = parseLocalDate(shiftPeriodAnchor(period, anchorDate, 1));
    return { start, end: formatLocalDate(addDays(nextStart, -1)) };
}

/** Return the sessions whose local day is inside a period, in the order given. */
function inPeriod(records: readonly SessionRecord[], { start, end }: Bounds): SessionRecord[] {
    return records.filter(/** Keep the sessions of the period. */ (record) => {
        const day = formatLocalDate(record.date);
        return day <= end && (start === null || day >= start);
    });
}

/**
 * Return how many days of a period have passed, counting today. The count starts at the first day ever worked, so the
 * days before it do not lower an average.
 */
function countDaysSoFar(records: readonly SessionRecord[], { start, end }: Bounds, today: string): number {
    const [firstWorked] = records.map(/** Read the day of a session. */ (record) => formatLocalDate(record.date)).sort();
    if (firstWorked === undefined) return 0;
    const from = start === null || firstWorked > start ? firstWorked : start;
    const to = today < end ? today : end;
    if (from > to) return 0;
    return Math.round((parseLocalDate(to).getTime() - parseLocalDate(from).getTime()) / MILLISECONDS_PER_DAY) + 1;
}

/** Return how much of its target a session reached, in percent. */
function completionOf(record: SessionRecord): number {
    return record.targetTimeSeconds > 0 ? record.actualTimeSeconds / record.targetTimeSeconds * 100 : 0;
}

/** Round to one decimal. */
function roundToTenth(value: number): number {
    return Math.round(value * 10) / 10;
}

/** The count, time and completion of a group of sessions. */
interface Totals {
    sessions: number;
    seconds: number;
    completionSum: number;
}

/** Add up sessions in groups named by a key of their local day. */
function totalsBy(records: readonly SessionRecord[], keyOf: (day: string) => string): Map<string, Totals> {
    const groups = new Map<string, Totals>();
    for (const record of records) {
        const key = keyOf(formatLocalDate(record.date));
        const totals = groups.get(key) ?? { sessions: 0, seconds: 0, completionSum: 0 };
        groups.set(key, {
            sessions: totals.sessions + 1,
            seconds: totals.seconds + record.actualTimeSeconds,
            completionSum: totals.completionSum + completionOf(record)
        });
    }
    return groups;
}

/** Return the first day of each point of the trend: days for a week or a month, months for a year or all time. */
function getBucketStarts(period: DashboardPeriod, anchorDate: string, records: readonly SessionRecord[]): string[] {
    if (period === 'week' || period === 'month') {
        const start = parseLocalDate(normalizePeriodAnchor(period, anchorDate));
        const length = period === 'week' ? 7 : getDaysInMonth(start);
        return Array.from({ length }, /** Return one day of the period. */ (_, offset) => formatLocalDate(addDays(start, offset)));
    }
    const year = anchorDate.slice(0, 4);
    if (period === 'year') {
        return Array.from({ length: 12 }, /** Return one month of the year. */ (_, month) => `${year}-${String(month + 1).padStart(2, '0')}-01`);
    }
    const days = records.map(/** Read the day of a session. */ (record) => formatLocalDate(record.date)).sort();
    const first = days[0];
    if (first === undefined) return [];
    const months: string[] = [];
    const last = normalizePeriodAnchor('month', anchorDate);
    for (let month = normalizePeriodAnchor('month', first); month <= last; month = shiftPeriodAnchor('month', month, 1)) {
        months.push(month);
    }
    return months;
}

/** Return the summary and the trend of a period. */
export function buildDashboardData(records: readonly SessionRecord[], period: DashboardPeriod, anchorDate: string, today: string): DashboardData {
    const bounds = getPeriodBounds(period, anchorDate);
    const sessions = inPeriod(records, bounds);
    const isDaily = period === 'week' || period === 'month';
    const states = isDaily ? calculateStreakStates(getWorkDays(records, today), today).states : new Map<string, string>();
    const groups = totalsBy(sessions, /** Name the trend point of a day. */ (day) => (isDaily ? day : `${day.slice(0, 7)}-01`));
    const totalSeconds = sessions.reduce(/** Add the time worked. */ (sum, record) => sum + record.actualTimeSeconds, 0);

    const daysSoFar = countDaysSoFar(records, bounds, today);

    const trend = getBucketStarts(period, anchorDate, sessions).map(/** Describe one point of the trend. */ (start): TrendBucket => {
        const totals = groups.get(start);
        return {
            bucket_start: start,
            total_time_seconds: totals?.seconds ?? 0,
            total_sessions: totals?.sessions ?? 0,
            average_completion_percentage: totals ? roundToTenth(totals.completionSum / totals.sessions) : null,
            is_rest_day: states.get(start) === 'rest'
        };
    });

    return {
        period: { type: period, anchor_date: anchorDate, start_date: bounds.start, end_date: bounds.end },
        summary: {
            total_time_seconds: totalSeconds,
            total_sessions: sessions.length,
            days_worked: new Set(sessions.map(/** Read the day of a session. */ (record) => formatLocalDate(record.date))).size,
            average_day_time_seconds: daysSoFar > 0 ? Math.round(totalSeconds / daysSoFar) : null
        },
        trend
    };
}

/** Turn a stored session into the one a history list draws. */
function toHistorySession(record: SessionRecord): HistorySession {
    return {
        id: record.id,
        date: record.date.toISOString().slice(0, -1),
        mission: record.mission,
        target_time_seconds: record.targetTimeSeconds,
        actual_time_seconds: record.actualTimeSeconds,
        percentage_completed: roundToTenth(completionOf(record)),
        completion_status: record.actualTimeSeconds >= record.targetTimeSeconds ? 'completed' : 'partial'
    };
}

/** Return one page of the history of a period, newest first, with the totals of each day the page shows. */
export function buildHistoryPage(
    records: readonly SessionRecord[],
    period: DashboardPeriod,
    anchorDate: string,
    cursor: HistoryCursor | null
): HistoryPage {
    const sessions = inPeriod(records, getPeriodBounds(period, anchorDate)).sort(
        /** Order by date, newest first, and by id when two share a date. */
        (first, second) => second.date.getTime() - first.date.getTime() || second.id.localeCompare(first.id)
    );
    const after = cursor === null ? sessions : sessions.filter(/** Keep the sessions that come after the cursor. */ (record) => {
        const date = record.date.toISOString().slice(0, -1);
        return date < cursor.date || (date === cursor.date && record.id.localeCompare(cursor.id) < 0);
    });
    const page = after.slice(0, PAGE_SIZE);
    const shownDays = new Set(page.map(/** Read the day of a session. */ (record) => formatLocalDate(record.date)));
    const dailySummaries: Record<string, DailySummary> = {};

    for (const [day, totals] of totalsBy(records, /** Group by day. */ (date) => date)) {
        if (!shownDays.has(day)) continue;
        dailySummaries[day] = {
            total_sessions: totals.sessions,
            total_time_seconds: totals.seconds,
            average_completion_percentage: roundToTenth(totals.completionSum / totals.sessions),
            average_session_time_seconds: Math.round(totals.seconds / totals.sessions)
        };
    }

    const last = page[page.length - 1];
    return {
        sessions: page.map(toHistorySession),
        daily_summaries: dailySummaries,
        next_cursor: after.length > page.length && last ? { date: last.date.toISOString().slice(0, -1), id: last.id } : null
    };
}
