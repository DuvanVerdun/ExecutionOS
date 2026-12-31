import { describe, expect, it } from 'vitest';
import type { SessionRecord } from '../types/session';
import { buildStreakData, calculateStreakStates } from './calculate';

/** Make a session saved at noon of a day, or at the time given. */
function session(date: string, actualTimeSeconds = 600, id = date): SessionRecord {
    return { id, date: new Date(date.includes('T') ? date : `${date}T12:00:00`), mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds };
}

describe('the streak rules', () => {
    it.each([
        ['three days in a row', ['2026-10-26', '2026-10-27', '2026-10-28'], '2026-10-28', 3, 2],
        ['two rest days keep the streak alive', ['2026-10-26'], '2026-10-29', 1, 0],
        ['a third idle day breaks it', ['2026-10-26'], '2026-10-30', 0, 0],
        ['a weekend of rest does not break it', ['2026-10-30', '2026-11-02'], '2026-11-02', 2, 2],
        ['no work at all', [], '2026-10-28', 0, 2]
    ] as const)('%s', (_name, workDays, today, streak, restDaysLeft) => {
        const result = calculateStreakStates(new Set(workDays), today);
        expect(result.currentStreak).toBe(streak);
        expect(result.restDaysRemaining).toBe(restDaysLeft);
    });

    it('gives today without work its own state, even with no sessions', () => {
        expect([...calculateStreakStates(new Set(), '2026-10-29').states]).toEqual([['2026-10-29', 'today']]);
        const { states } = calculateStreakStates(new Set(['2026-10-27']), '2026-10-29');
        expect(states.get('2026-10-29')).toBe('today');
        expect(states.get('2026-10-28')).toBe('rest');
    });
});

describe('the streak calendar', () => {
    const records = [
        session('2026-10-27', 600, 'a'),
        session('2026-10-27T15:00:00', 300, 'b'),
        session('2026-10-28', 0),
        session('2026-09-01', 900)
    ];

    it('gives each day its sessions and time, and counts the days worked ever', () => {
        const october = buildStreakData(records, '2026-10-01', '2026-10-29');
        const days = new Map(october.calendar.days.map(/** Name a day by its date. */ (day) => [day.date, day]));
        expect(days.get('2026-10-27')).toMatchObject({ state: 'work', total_sessions: 2, total_time_seconds: 900 });
        expect(days.get('2026-10-28')).toMatchObject({ total_sessions: 1, total_time_seconds: 0 });
        expect(days.get('2026-10-29')).toMatchObject({ state: 'today', total_sessions: 0, total_time_seconds: 0 });
        expect(days.get('2026-10-30')).toMatchObject({ state: 'neutral' });
        expect(october.total_worked_days).toBe(2);
    });

    it('counts no days for a new user', () => {
        expect(buildStreakData([], '2026-10-01', '2026-10-29').total_worked_days).toBe(0);
    });
});
