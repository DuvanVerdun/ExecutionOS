import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { stopSessionRecords } from '../session/records';
import { initializeStreakState, streakStore } from '../streak/streak';
import { fakeFirebase } from '../test/firebase';
import { dashboardStore, loadDashboard, loadMoreSessions, refreshDashboard, resetDashboardData, setSessionMission, type DashboardSurface } from './dashboard';

/** Save sessions on 9 November 2026, numbered from 1, the newest first. */
function save(count: number): void {
    for (let number = 1; number <= count; number += 1) {
        fakeFirebase.addSession('u1', `s${number}`, { date: new Date(2026, 10, 9, 20, 0, -number).toISOString(), mission: `Mission ${number}` });
    }
}

/** Remove a session from the database, as a delete does. */
async function removeSaved(id: string): Promise<void> {
    const { deleteSession } = await import('../session/api');
    await deleteSession(id);
}

/** Show the week of 9 November 2026. */
function selectWeek(start = '2026-11-09'): void {
    dashboardStore.update({ anchorDates: { week: start, month: '', year: '', all_time: '' } });
}

/** The IDs of the sessions on the list. */
function shownIds(): string[] {
    return dashboardStore.get().sessions.map(/** Read the ID of a session. */ (item) => item.id);
}

/** Record the surface after each change while something runs. */
async function surfacesDuring(work: () => Promise<void>): Promise<DashboardSurface[]> {
    const seen: DashboardSurface[] = [];
    const stopListening = dashboardStore.subscribe(/** Record the surface. */ () => { seen.push(dashboardStore.get().surface); });
    await work();
    stopListening();
    return seen;
}

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
    initializeStreakState();
    resetDashboardData();
    dashboardStore.update({ period: 'week' });
    selectWeek();
});

describe('refreshing the Dashboard after a delete', () => {
    it('removes the deleted session at once, before the data loads again', async () => {
        save(3);
        await loadDashboard();
        await removeSaved('s2');
        const refreshing = refreshDashboard('s2');
        expect(shownIds()).toEqual(['s1', 's3']);
        await refreshing;
        expect(shownIds()).toEqual(['s1', 's3']);
    });

    it('never shows the loading screen, and updates the totals', async () => {
        save(3);
        await loadDashboard();
        await removeSaved('s2');
        const seen = await surfacesDuring(() => refreshDashboard('s2'));
        expect(seen).not.toContain('loading');
        expect(dashboardStore.get().data?.summary.total_sessions).toBe(2);
        expect(dashboardStore.get().dailySummaries['2026-11-09']?.total_sessions).toBe(2);
    });

    it('loads more pages to keep the list as long as it was', async () => {
        save(45);
        await loadDashboard();
        await loadMoreSessions();
        expect(shownIds()).toHaveLength(40);
        await removeSaved('s2');
        await refreshDashboard('s2');
        expect(shownIds()).toHaveLength(40);
        expect(shownIds()).not.toContain('s2');
    });

    it('shows the empty state when the deleted session was the last one of the period', async () => {
        save(1);
        await loadDashboard();
        await removeSaved('s1');
        await refreshDashboard('s1');
        expect(dashboardStore.get().surface).toBe('empty');
    });

    it('also reloads the streak, which a delete can change', async () => {
        save(2);
        await loadDashboard();
        streakStore.update({ totalWorkedDays: null });
        await removeSaved('s2');
        await refreshDashboard('s2');
        expect(streakStore.get().totalWorkedDays).toBe(1);
    });

    it('loads the whole Dashboard again when the refresh fails', async () => {
        save(3);
        await loadDashboard();
        stopSessionRecords();
        fakeFirebase.failNextRead(new Error('offline'));
        await refreshDashboard('s2');
        expect(dashboardStore.get().surface).toBe('data');
        expect(dashboardStore.get().data?.summary.total_sessions).toBe(3);
    });

    it('stops showing that more sessions are loading when the refresh ends', async () => {
        save(3);
        await loadDashboard();
        dashboardStore.update({ isLoadingMore: true });
        await refreshDashboard('s2');
        expect(dashboardStore.get().isLoadingMore).toBe(false);
    });
});

describe('changing a mission on the list', () => {
    it('changes only the session that matches, and leaves the totals alone', async () => {
        save(3);
        await loadDashboard();
        const totalsBefore = dashboardStore.get().data;
        setSessionMission('s2', 'a new mission');
        expect(dashboardStore.get().sessions.map(/** Read the mission of a session. */ (item) => item.mission)).toEqual(['Mission 1', 'a new mission', 'Mission 3']);
        expect(dashboardStore.get().data).toBe(totalsBefore);
    });
});

describe('loading the Dashboard', () => {
    it('shows the loading screen first, then the data', async () => {
        save(1);
        const seen = await surfacesDuring(() => loadDashboard());
        expect(seen).toContain('loading');
        expect(dashboardStore.get().surface).toBe('data');
    });

    it('shows the error state when the database cannot be read', async () => {
        fakeFirebase.failNextRead(new Error('offline'));
        await loadDashboard();
        expect(dashboardStore.get().surface).toBe('error');
    });
});

describe('coming back to the Dashboard', () => {
    it('keeps the loaded data on screen while the new data loads', async () => {
        save(1);
        await loadDashboard();
        const seen = await surfacesDuring(() => loadDashboard());
        expect(seen).not.toContain('loading');
        expect(dashboardStore.get().surface).toBe('data');
    });

    it('shows the loading screen again when the period changes', async () => {
        save(1);
        await loadDashboard();
        selectWeek('2026-11-02');
        expect(await surfacesDuring(() => loadDashboard())).toContain('loading');
    });

    it('shows the loading screen again after the data was forgotten', async () => {
        save(1);
        await loadDashboard();
        resetDashboardData();
        expect(dashboardStore.get().data).toBeNull();
        expect(await surfacesDuring(() => loadDashboard())).toContain('loading');
    });

    it('keeps the loaded data when the new load fails', async () => {
        save(1);
        await loadDashboard();
        stopSessionRecords();
        fakeFirebase.failNextRead(new Error('offline'));
        await loadDashboard();
        expect(dashboardStore.get().surface).toBe('data');
        expect(dashboardStore.get().data?.summary.total_sessions).toBe(1);
    });
});
