import { Fragment, useRef, useState } from 'react';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useInView } from '../hooks/useInView';
import { useT } from '../i18n/i18n';
import { at } from '../lib/arrays';
import { closestElement } from '../lib/dom';
import { formatSessionDateLabel, groupSessionsByLocalDate } from '../lib/dates';
import { formatDurationHoursMinutes } from '../lib/durations';
import { useStore } from '../lib/store';
import { SessionDayHeader, SessionMenu, SessionRow } from '../shared/SessionCard';
import type { HistorySession } from '../types/session';
import { dashboardStore, loadMoreSessions, refreshDashboard, retryPagination, setSessionMission } from './dashboard';

interface DashboardSessionRowProps {
    session: HistorySession;
    isMenuOpen: boolean;
    onToggleMenu: () => void;
}

/** Draw a session of the Dashboard with its menu. */
function DashboardSessionRow({ session, isMenuOpen, onToggleMenu }: DashboardSessionRowProps) {
    return (
        <SessionRow
            mission={session.mission}
            session={session}
            menu={(
                <SessionMenu
                    sessionId={session.id}
                    mission={session.mission}
                    screen="dashboard"
                    onMissionChanged={(mission) => { setSessionMission(session.id, mission); }}
                    isOpen={isMenuOpen}
                    onToggle={onToggleMenu}
                    reload={() => refreshDashboard(session.id)}
                />
            )}
        />
    );
}

/** Draw the session history, or a message when the period has no sessions. */
export function SessionHistory() {
    const t = useT();
    const { sessions, dailySummaries, nextCursor, isLoading, isLoadingMore, paginationFailed, paginationMessage } = useStore(dashboardStore);
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    useDocumentEvent('click', /** Close history menus when clicking outside their controls. */ (event) => {
        if (closestElement(event.target, '.dashboard-session-menu, .dashboard-session-open-menu-icon, .modal-overlay', Element)) return;
        setOpenMenuId(null);
    });

    useInView(
        sentinelRef,
        () => { void loadMoreSessions(); },
        !isLoading && nextCursor !== null && !paginationFailed,
        `${sessions.length}:${isLoadingMore}`
    );

    if (sessions.length === 0) {
        return (
            <div id="dashboard-sessions-list-container">
                <h2 className="dashboard-content-title">{t('dashboard.sessionHistory')}</h2>
                <p className="dashboard-empty-period-message">{t('dashboard.noSessions')}</p>
            </div>
        );
    }

    const groups = [...groupSessionsByLocalDate(sessions).entries()];

    return (
        <div id="dashboard-sessions-list-container">
            <h2 className="dashboard-content-title">{t('dashboard.sessionHistory')}</h2>
            {groups.map(/** Draw the card of one local day. */ ([dateKey, daySessions]) => {
                const dailySummary = dailySummaries[dateKey];
                const hasSummary = dailySummary !== undefined && dailySummary.total_sessions > 1;
                const firstSession = at(daySessions, 0);
                return (
                    <div key={dateKey} className="dashboard-session-card" id={`session-card-${dateKey}`}>
                        <SessionDayHeader
                            label={formatSessionDateLabel(firstSession)}
                            summary={hasSummary ? [
                                t('dashboard.dailySessions', { count: dailySummary.total_sessions }),
                                t('session.focused', { time: formatDurationHoursMinutes(dailySummary.total_time_seconds) }),
                                t('dashboard.dailyCompletion', { percentage: Math.round(dailySummary.average_completion_percentage) })
                            ] : undefined}
                        />
                        {daySessions.map(/** Draw a session and the line above it. */ (session) => (
                            <Fragment key={session.id}>
                                <span className="dashboard-session-division-line"></span>
                                <DashboardSessionRow
                                    session={session}
                                    isMenuOpen={openMenuId === session.id}
                                    onToggleMenu={() => { setOpenMenuId(openMenuId === session.id ? null : session.id); }}
                                />
                            </Fragment>
                        ))}
                    </div>
                );
            })}
            <div ref={sentinelRef} id="dashboard-sessions-load-sentinel" style={{ display: !isLoading && nextCursor !== null ? 'flex' : 'none' }}>
                <p id="dashboard-pagination-message" role="status" aria-live="polite">{paginationMessage}</p>
                <button type="button" id="dashboard-pagination-retry-btn" hidden={!paginationFailed} onClick={retryPagination}>{t('common.retry')}</button>
            </div>
        </div>
    );
}
