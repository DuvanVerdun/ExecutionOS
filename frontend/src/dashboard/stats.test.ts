import { afterAll, describe, expect, it } from 'vitest';
import type { DashboardData, DashboardPeriod } from '../types/dashboard';
import type { SessionRecord } from '../types/session';
import { buildDashboardData, buildHistoryPage, PAGE_SIZE } from './stats';

const zone = process.env['TZ'];

afterAll(() => {
    process.env['TZ'] = zone;
});

/** Make a session saved at the given time. */
function session(date: string, actualTimeSeconds = 600, id = date): SessionRecord {
    return { id, date: new Date(date), mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds };
}

/** Return the days of the trend that have sessions, with how many. */
function sessionsPerDay(data: DashboardData): Record<string, number> {
    return Object.fromEntries(data.trend.filter((day) => day.total_sessions > 0).map((day) => [day.bucket_start, day.total_sessions]));
}

describe('the period bounds', () => {
    it.each([
        ['week starts on Monday', 'week', '2026-10-28', '2026-10-26', '2026-11-01'],
        ['December ends on the 31st', 'month', '2026-12-15', '2026-12-01', '2026-12-31'],
        ['leap-year February', 'month', '2028-02-10', '2028-02-01', '2028-02-29'],
        ['whole year', 'year', '2026-06-15', '2026-01-01', '2026-12-31'],
        ['all time has no start', 'all_time', '2026-10-28', null, '2026-10-28']
    ] as const satisfies readonly (readonly [string, DashboardPeriod, string, string | null, string])[])('%s', (_name, period, anchor, start, end) => {
        expect(buildDashboardData([], period, anchor, anchor).period).toEqual({ type: period, anchor_date: anchor, start_date: start, end_date: end });
    });
});

describe('the Dashboard numbers', () => {
    it.each([
        ['counting the days without work', 'week', '2026-10-28', '2026-10-30', 1440],
        ['starting at the first day ever worked', 'month', '2026-10-28', '2026-10-30', 1440],
        ['up to the end of a past period', 'week', '2026-10-28', '2026-11-20', 1029],
        ['none before the first day worked', 'week', '2026-10-19', '2026-10-30', null],
        ['all time up to today', 'all_time', '2026-10-30', '2026-10-30', 1440]
    ] as const satisfies readonly (readonly [string, DashboardPeriod, string, string, number | null])[])('average the time of a day, %s', (_name, period, anchor, today, average) => {
        const records = [session('2026-10-26T09:00:00', 3600), session('2026-10-28T12:00:00', 3600)];
        expect(buildDashboardData(records, period, anchor, today).summary.average_day_time_seconds).toBe(average);
    });

    it('follow the timezone of the user', () => {
        const records = [session('2026-10-27T12:00:00Z', 1800), session('2026-10-28T02:00:00Z', 3600)];
        process.env['TZ'] = 'UTC';
        const inUtc = buildDashboardData(records, 'week', '2026-10-28', '2026-10-28');
        process.env['TZ'] = 'America/Argentina/Buenos_Aires';
        const inBuenosAires = buildDashboardData(records, 'week', '2026-10-28', '2026-10-28');

        for (const result of [inUtc, inBuenosAires]) {
            expect(result.summary).toMatchObject({ total_time_seconds: 5400, total_sessions: 2 });
        }
        expect(sessionsPerDay(inUtc)).toEqual({ '2026-10-27': 1, '2026-10-28': 1 });
        expect(sessionsPerDay(inBuenosAires)).toEqual({ '2026-10-27': 2 });
        expect(inUtc.summary.days_worked).toBe(2);
        expect(inBuenosAires.summary.days_worked).toBe(1);
    });

    it.each([
        ['week', '2026-10-26', 2],
        ['month', '2026-10-01', 2],
        ['year', '2026-10-01', 3],
        ['all_time', '2026-10-31', 3]
    ] as const)('count each day worked once in a %s', (period, anchor, days) => {
        const records = [
            session('2026-10-26T09:00:00'), session('2026-10-26T15:00:00'),
            session('2026-10-29T12:00:00'), session('2026-09-15T12:00:00')
        ];
        expect(buildDashboardData(records, period, anchor, '2026-10-31').summary.days_worked).toBe(days);
    });

    it('say which days of a daily trend were rest days', () => {
        const records = [session('2026-10-26T12:00:00')];
        const week = buildDashboardData(records, 'week', '2026-10-26', '2026-11-05');
        const month = buildDashboardData(records, 'month', '2026-10-01', '2026-11-05');
        const year = buildDashboardData(records, 'year', '2026-10-01', '2026-11-05');

        expect(week.trend.map((day) => day.is_rest_day)).toEqual([false, true, true, false, false, false, false]);
        expect(month.trend.filter((day) => day.is_rest_day).map((day) => day.bucket_start)).toEqual(['2026-10-27', '2026-10-28']);
        expect(year.trend.some((bucket) => bucket.is_rest_day)).toBe(false);
    });
});

describe('the history', () => {
    it('gives every session once across pages, also when two share a date', () => {
        const records = Array.from({ length: PAGE_SIZE + 2 }, (_, index) => session('2026-10-26T12:00:00', 600, `s${String(index).padStart(2, '0')}`));
        const first = buildHistoryPage(records, 'week', '2026-10-26', null);
        const second = buildHistoryPage(records, 'week', '2026-10-26', first.next_cursor);
        const ids = [...first.sessions, ...second.sessions].map((item) => item.id);

        expect(first.sessions).toHaveLength(PAGE_SIZE);
        expect(new Set(ids).size).toBe(PAGE_SIZE + 2);
        expect(second.next_cursor).toBeNull();
        expect(second.daily_summaries['2026-10-26']?.total_sessions).toBe(PAGE_SIZE + 2);
    });
});
