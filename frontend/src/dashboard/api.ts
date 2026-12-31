import { authStore } from '../auth/state';
import { formatLocalDate } from '../lib/dates';
import { loadSessionRecords } from '../session/records';
import type { DashboardData, DashboardPeriod } from '../types/dashboard';
import type { HistoryCursor, HistoryPage, SessionRecord } from '../types/session';
import { buildDashboardData, buildHistoryPage } from './stats';

/** Return the sessions of the signed-in account. */
function loadOwnRecords(): Promise<readonly SessionRecord[]> {
    const { userId } = authStore.get();
    if (userId === null) throw new Error('Nobody is signed in');
    return loadSessionRecords(userId);
}

/** Return the summary and trend data of the selected period. */
export async function fetchDashboardData(period: DashboardPeriod, anchorDate: string): Promise<DashboardData> {
    return buildDashboardData(await loadOwnRecords(), period, anchorDate, formatLocalDate(new Date()));
}

/** Return a page of the sessions of a period and their daily summaries. */
export async function fetchSessionsPage(period: DashboardPeriod, anchorDate: string, cursor: HistoryCursor | null = null): Promise<HistoryPage> {
    return buildHistoryPage(await loadOwnRecords(), period, anchorDate, cursor);
}
