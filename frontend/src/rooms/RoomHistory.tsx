import { Fragment, useRef, useState } from 'react';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useInView } from '../hooks/useInView';
import { useT } from '../i18n/i18n';
import { at } from '../lib/arrays';
import { formatSessionDateLabel, groupSessionsByLocalDate } from '../lib/dates';
import { closestElement } from '../lib/dom';
import { formatDurationHoursMinutes } from '../lib/durations';
import { useStore } from '../lib/store';
import { SessionDayHeader, SessionMenu, SessionRow } from '../shared/SessionCard';
import type { RoomHistorySession } from '../types/rooms';
import { handleRoomHistoryRetry, loadMoreRoomSessions, loadRoom, setRoomSessionMission } from './room';
import { roomStore } from './state';

/** Draw a room session: its mission, who worked it and its times, and the menu when the session is the user's own. */
function RoomSessionRow({ session, isMenuOpen, onToggleMenu }: { session: RoomHistorySession; isMenuOpen: boolean; onToggleMenu: () => void }) {
    const t = useT();
    return (
        <SessionRow
            mission={session.mission_hidden ? t('rooms.missionHidden') : session.mission ?? ''}
            isMissionMuted={session.mission_hidden}
            session={session}
            author={(
                <>
                    <span className="room-session-username">{session.username}</span>
                    {session.is_former_member && <span className="room-session-former"> {t('rooms.formerMember')}</span>}
                    {' · '}
                </>
            )}
            menu={session.is_mine && (
                <SessionMenu
                    sessionId={session.id}
                    mission={session.mission ?? ''}
                    screen="room"
                    onMissionChanged={(mission) => { setRoomSessionMission(session.id, mission); }}
                    isOpen={isMenuOpen}
                    onToggle={onToggleMenu}
                    reload={() => loadRoom({ silent: true, reloadHistory: true })}
                />
            )}
        />
    );
}

/** Draw the room history. */
export function RoomHistory() {
    const t = useT();
    const { sessions, dailySummaries, nextCursor, historyLoaded, historyFailure, historyMessage, isLoading, isLoadingMore } = useStore(roomStore);
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    useDocumentEvent('click', /** Close history menus when clicking outside their controls. */ (event) => {
        if (closestElement(event.target, '.dashboard-session-menu, .dashboard-session-open-menu-icon, .modal-overlay', Element)) return;
        setOpenMenuId(null);
    });

    useInView(
        sentinelRef,
        () => { void loadMoreRoomSessions(); },
        nextCursor !== null && historyFailure === null && !isLoading,
        `${sessions.length}:${isLoadingMore}`
    );

    const groups = [...groupSessionsByLocalDate(sessions).entries()];

    return (
        <>
            <div id="room-history" className="room-history">
                {groups.map(/** Draw the card of one local day. */ ([dateKey, daySessions]) => {
                    const dailySummary = dailySummaries[dateKey];
                    const hasSummary = dailySummary !== undefined && dailySummary.total_sessions > 1;
                    return (
                        <div key={dateKey} className="dashboard-session-card">
                            <SessionDayHeader
                                label={formatSessionDateLabel(at(daySessions, 0))}
                                summary={hasSummary ? [
                                    t('dashboard.dailySessions', { count: dailySummary.total_sessions }),
                                    t('session.focused', { time: formatDurationHoursMinutes(dailySummary.total_time_seconds) }),
                                    t('session.completion', { percentage: Math.round(dailySummary.average_completion_percentage) })
                                ] : undefined}
                            />
                            {daySessions.map(/** Draw a session and the line above it. */ (session) => (
                                <Fragment key={session.id}>
                                    <span className="dashboard-session-division-line"></span>
                                    <RoomSessionRow
                                        session={session}
                                        isMenuOpen={openMenuId === session.id}
                                        onToggleMenu={() => { setOpenMenuId(openMenuId === session.id ? null : session.id); }}
                                    />
                                </Fragment>
                            ))}
                        </div>
                    );
                })}
            </div>
            <div id="room-history-empty" className="room-history-empty" style={{ display: historyLoaded && sessions.length === 0 ? 'flex' : 'none' }}>
                <h3 className="room-history-empty-title">{t('rooms.historyEmptyTitle')}</h3>
                <p className="room-history-empty-text">{t('rooms.historyEmptyText')}</p>
            </div>
            <div
                ref={sentinelRef}
                id="room-history-sentinel"
                className="room-history-sentinel"
                style={{ display: historyFailure !== null || nextCursor !== null ? 'flex' : 'none' }}
            >
                <p id="room-history-message" role="status" aria-live="polite">{historyMessage}</p>
                <button type="button" id="room-history-retry-btn" hidden={historyFailure === null} onClick={() => { void handleRoomHistoryRetry(); }}>{t('common.retry')}</button>
            </div>
        </>
    );
}
