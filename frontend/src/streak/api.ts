import { requireUserId } from '../auth/state';
import { formatLocalDate } from '../lib/dates';
import { loadSessionRecords } from '../session/records';
import type { StreakData } from '../types/dashboard';
import { buildStreakData } from './calculate';

/** Return the streak and calendar of a month, from the sessions of the signed-in account. */
export async function fetchStreak(anchorDate: string): Promise<StreakData> {
    return buildStreakData(await loadSessionRecords(requireUserId()), anchorDate, formatLocalDate(new Date()));
}
