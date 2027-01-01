import { addDays, formatLocalDate, getDaysInMonth, parseLocalDate } from '../lib/dates';
import type { CalendarDay, CalendarState, StreakData } from '../types/dashboard';
import type { SessionRecord } from '../types/session';

/** The rest days a week allows before a day without work is missed. */
const REST_DAYS_PER_WEEK = 2;

/** Return the Monday of the week of a date. */
function getMonday(date: Date): Date {
    return addDays(date, -((date.getDay() + 6) % 7));
}

interface StreakStates {
    currentStreak: number;
    restDaysRemaining: number;
    /** The state of each day from the first day with work to today, by YYYY-MM-DD. */
    states: Map<string, CalendarState>;
}

/**
 * Walk the days from the first one with work to today. A week runs from Monday and has two rest days, and a third day
 * without work restarts the streak. Today without work is `today`: it is still open, so it is not rest or missed.
 */
export function calculateStreakStates(workDays: ReadonlySet<string>, today: string): StreakStates {
    const firstWorkDay = [...workDays].sort()[0];
    if (firstWorkDay === undefined) {
        return { currentStreak: 0, restDaysRemaining: REST_DAYS_PER_WEEK, states: new Map([[today, 'today']]) };
    }

    const states = new Map<string, CalendarState>();
    let currentStreak = 0;
    let week = '';
    let restDaysUsed = 0;

    for (let date = parseLocalDate(firstWorkDay); formatLocalDate(date) <= today; date = addDays(date, 1)) {
        const day = formatLocalDate(date);
        const monday = formatLocalDate(getMonday(date));
        if (monday !== week) {
            week = monday;
            restDaysUsed = 0;
        }

        if (workDays.has(day)) {
            currentStreak += 1;
            states.set(day, 'work');
        } else if (day === today) {
            states.set(day, 'today');
        } else if (currentStreak > 0 && restDaysUsed < REST_DAYS_PER_WEEK) {
            restDaysUsed += 1;
            states.set(day, 'rest');
        } else {
            currentStreak = 0;
            states.set(day, 'missed');
        }
    }

    return { currentStreak, restDaysRemaining: Math.max(0, REST_DAYS_PER_WEEK - restDaysUsed), states };
}

/** Return the state of each day of the week of today, from Monday to Sunday. Days outside the streak history are neutral. */
function getWeekStates(states: ReadonlyMap<string, CalendarState>, today: string): CalendarState[] {
    const monday = getMonday(parseLocalDate(today));
    return Array.from({ length: 7 }, /** Return the state of one day. */ (_, index) => states.get(formatLocalDate(addDays(monday, index))) ?? 'neutral');
}

/** Return the days up to today that have time worked. */
export function getWorkDays(records: readonly SessionRecord[], today: string): Set<string> {
    const workDays = new Set<string>();
    for (const record of records) {
        const day = formatLocalDate(record.date);
        if (record.actualTimeSeconds > 0 && day <= today) workDays.add(day);
    }
    return workDays;
}

/** Return the streak, the calendar of the month of the anchor date, and the week of today. */
export function buildStreakData(records: readonly SessionRecord[], anchorDate: string, today: string): StreakData {
    const workDays = getWorkDays(records, today);
    const { currentStreak, restDaysRemaining, states } = calculateStreakStates(workDays, today);

    const totals = new Map<string, { sessions: number; seconds: number }>();
    for (const record of records) {
        const day = formatLocalDate(record.date);
        const total = totals.get(day) ?? { sessions: 0, seconds: 0 };
        totals.set(day, { sessions: total.sessions + 1, seconds: total.seconds + record.actualTimeSeconds });
    }

    const month = anchorDate.slice(0, 7);
    const days = Array.from({ length: getDaysInMonth(parseLocalDate(anchorDate)) }, /** Describe one day of the month. */ (_, index): CalendarDay => {
        const date = `${month}-${String(index + 1).padStart(2, '0')}`;
        return {
            date,
            state: date > today ? 'neutral' : states.get(date) ?? 'neutral',
            totalSessions: totals.get(date)?.sessions ?? 0,
            totalTimeSeconds: totals.get(date)?.seconds ?? 0
        };
    });

    return {
        currentStreak: currentStreak,
        totalWorkedDays: workDays.size,
        restDaysRemaining: restDaysRemaining,
        calendar: { month, days },
        week: getWeekStates(states, today)
    };
}
