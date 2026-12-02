import { formatLocalDate, parseLocalDate, shiftMonthAnchor } from '@/lib/dates';
import { createStore } from '@/lib/store';
import type { StreakData } from '@/types/dashboard';
import { fetchStreak } from './api';

/** What the streak calendar shows: nothing yet, a loading placeholder, the calendar, or an error. */
export type StreakView = 'idle' | 'loading' | 'ready' | 'failed';

interface StreakState {
    /** The first day of the month on show, as YYYY-MM-DD. */
    anchorDate: string;
    view: StreakView;
    calendar: StreakData['calendar'];
    restDaysRemaining: number;
    /** The current streak in days. Null until the first calendar loads. */
    currentStreak: number | null;
    /** The days with work, ever. Null until the first calendar loads. */
    totalWorkedDays: number | null;
}

/** Return the state of someone whose streak has not loaded yet, on the month of today. */
function createInitialState(): StreakState {
    return {
        anchorDate: formatLocalDate(new Date()),
        view: 'idle',
        calendar: { month: '', days: [] },
        restDaysRemaining: 0,
        currentStreak: null,
        totalWorkedDays: null
    };
}

export const streakStore = createStore<StreakState>(createInitialState());

/** Grows with every load, so older results can be ignored. */
let loadGeneration = 0;

/** The months that were loaded, by month as YYYY-MM. A month that comes back shows what it had while its new data loads. */
const monthCache = new Map<string, Pick<StreakState, 'calendar' | 'restDaysRemaining'>>();

/** Forget the streak and the months that were loaded. Used when the user signs out. */
export function resetStreak(): void {
    loadGeneration += 1;
    monthCache.clear();
    streakStore.set(createInitialState());
}

/** Create a neutral placeholder calendar for the month of an anchor date. */
function createPlaceholderCalendar(anchorDate: string): StreakData['calendar'] {
    const month = parseLocalDate(anchorDate);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return {
        month: anchorDate.slice(0, 7),
        days: Array.from({ length: daysInMonth }, /** Create a neutral placeholder for each calendar day. */ (_, index) => ({
            date: `${anchorDate.slice(0, 7)}-${String(index + 1).padStart(2, '0')}`,
            state: 'neutral',
            total_sessions: 0,
            total_time_seconds: 0
        }))
    };
}

/** Fetch and show streak information for the month that is selected. A month that was loaded before shows at once, and refreshes in place. */
export async function loadStreak(): Promise<void> {
    const generation = ++loadGeneration;
    const anchorDate = streakStore.get().anchorDate;
    const month = anchorDate.slice(0, 7);
    const cached = monthCache.get(month);
    if (cached) streakStore.update({ view: 'ready', ...cached });
    else streakStore.update({ view: 'loading', calendar: createPlaceholderCalendar(anchorDate) });
    try {
        const result = await fetchStreak(anchorDate);
        if (generation !== loadGeneration) return;
        if (!result.success) throw new Error(result.error);
        const loaded = { calendar: result.calendar, restDaysRemaining: result.rest_days_remaining_this_week };
        monthCache.set(month, loaded);
        streakStore.update({ view: 'ready', ...loaded, currentStreak: result.current_streak, totalWorkedDays: result.total_worked_days });
    } catch (error) {
        if (generation !== loadGeneration) return;
        console.error('Streak loading error:', error);
        if (!cached) streakStore.update({ view: 'failed', calendar: createPlaceholderCalendar(anchorDate) });
    }
}

/** Show the previous or next calendar month. */
export function shiftStreakMonth(direction: number): void {
    streakStore.update({ anchorDate: shiftMonthAnchor(streakStore.get().anchorDate, direction) });
    void loadStreak();
}

/** Go back to the month of today, and load it. */
export function showCurrentStreakMonth(): void {
    streakStore.update({ anchorDate: formatLocalDate(new Date()) });
    void loadStreak();
}
