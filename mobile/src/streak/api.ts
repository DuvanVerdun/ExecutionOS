import { apiFetch } from '@/auth/http';
import { getTimezone } from '@/lib/dates';
import type { ApiResult } from '@/types/api';
import type { StreakData } from '@/types/dashboard';

/** Request streak and calendar data for a month. */
export function fetchStreak(anchorDate: string): Promise<ApiResult<StreakData>> {
    const params = new URLSearchParams({ anchor_date: anchorDate, timezone: getTimezone() });
    return apiFetch<ApiResult<StreakData>>({ path: `streak?${params.toString()}`, method: 'GET' });
}
