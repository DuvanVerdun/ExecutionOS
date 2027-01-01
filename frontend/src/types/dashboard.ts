export type DashboardPeriod = 'week' | 'month' | 'year' | 'all_time';

export type DashboardMetric = 'time' | 'sessions' | 'completion';

export interface TrendBucket {
    bucketStart: string;
    totalTimeSeconds: number;
    totalSessions: number;
    averageCompletionPercentage: number | null;
    /** A day of a week or a month that the streak counted as rest. Months and years have none. */
    isRestDay: boolean;
}

/** The first and last day of a period. An all-time period has no start. */
export interface PeriodRange {
    startDate: string | null;
    endDate: string;
}

export interface DashboardData {
    period: PeriodRange;
    summary: {
        totalTimeSeconds: number;
        totalSessions: number;
        /** The days of the period that have at least one session. */
        daysWorked: number;
        averageDayTimeSeconds: number | null;
    };
    trend: TrendBucket[];
}

/** `today` is today without work: it is still open, so it is not rest or missed. */
export type CalendarState = 'work' | 'rest' | 'missed' | 'neutral' | 'today';

export interface CalendarDay {
    date: string;
    state: CalendarState;
    /** The sessions of that local day, and the time worked in them. */
    totalSessions: number;
    totalTimeSeconds: number;
}

export interface StreakData {
    currentStreak: number;
    /** The days with work, ever. */
    totalWorkedDays: number;
    restDaysRemaining: number;
    calendar: {
        month: string;
        days: CalendarDay[];
    };
    /** The state of each day of this week, from Monday to Sunday. */
    week: CalendarState[];
}
