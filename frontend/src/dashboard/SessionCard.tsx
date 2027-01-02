import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '../i18n/i18n';
import { useLeaving } from '../hooks/useLeaving';
import { formatDurationHoursMinutes } from '../lib/durations';
import { deleteSession } from '../session/api';
import type { HistorySession } from '../types/session';
import { confirmAction } from '../shared/confirm';
import { EditMissionModal } from './EditMissionModal';
import { ProgressRing } from '../shared/ProgressRing';

/** Draw the header of a day of sessions: its date, and the summary of the day when it has one. */
export function SessionDayHeader({ label, summary }: { label: string; summary?: readonly string[] | undefined }) {
    return (
        <div className="dashboard-session-day-header">
            <p className="dashboard-session-date">{label}</p>
            {summary && <p className="dashboard-daily-summary">{summary.join(' · ')}</p>}
        </div>
    );
}

/** Draw how much of its target a session reached: the percentage and a ring that turns teal once the target is reached. */
function SessionCompletion({ percentage }: { percentage: number }) {
    const t = useT();
    const shown = Math.floor(percentage);
    return (
        <div className="dashboard-session-completion" role="img" aria-label={t('session.completion', { percentage: shown })}>
            <span className="dashboard-session-percentage" aria-hidden="true">{`${shown}%`}</span>
            <ProgressRing
                className="dashboard-session-ring"
                percentage={percentage}
                beforeTargetColor="var(--color-text)"
                afterTargetColor="var(--color-reward)"
            />
        </div>
    );
}

interface SessionRowProps {
    mission: string;
    /** Draw the mission in grey, for a text that stands in for it, such as a hidden mission. */
    isMissionMuted?: boolean;
    /** What goes before the times, such as who worked the session. */
    author?: ReactNode;
    session: Pick<HistorySession, 'category' | 'targetTimeSeconds' | 'actualTimeSeconds' | 'percentageCompleted'>;
    /** The menu of the session, when the user may change it. Its slot keeps its width without one, so the rings line up. */
    menu?: ReactNode;
}

/** Draw a session on two lines, the mission and then its category and its times, with its completion and its menu at the end. */
export function SessionRow({ mission, isMissionMuted = false, author, session, menu }: SessionRowProps) {
    const t = useT();
    return (
        <div className="dashboard-session-row">
            <div className="dashboard-session-info">
                <p className={isMissionMuted ? 'dashboard-session-mission is-muted' : 'dashboard-session-mission'}>{mission}</p>
                <p className="dashboard-session-times">
                    {author}
                    {session.category && `${t(`category.${session.category}`)} · `}
                    {t('session.focused', { time: formatDurationHoursMinutes(session.actualTimeSeconds) })}
                    {' · '}
                    {t('session.target', { time: formatDurationHoursMinutes(session.targetTimeSeconds) })}
                </p>
            </div>
            <SessionCompletion percentage={session.percentageCompleted} />
            <div className="dashboard-session-menu-slot">{menu}</div>
        </div>
    );
}

interface SessionMenuProps {
    sessionId: string;
    /** The mission that the session has now. */
    mission: string;
    isOpen: boolean;
    onToggle: () => void;
    /** Show the new mission on the card, after it is saved. */
    onMissionChanged: (mission: string) => void;
    /** Reload the data that shows the session, after it is deleted. */
    reload: () => Promise<void>;
}

/** Draw the menu icon of a session and its menu with the Edit Mission and Delete buttons. */
export function SessionMenu({ sessionId, mission, isOpen, onToggle, onMissionChanged, reload }: SessionMenuProps) {
    const t = useT();
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);
    const { shown: shownMenu, isLeaving } = useLeaving(isOpen ? true : null);

    /** Delete the session, then reload the Dashboard. */
    async function handleDelete(): Promise<void> {
        if (!await confirmAction({ message: t('session.deleteConfirm'), confirmLabel: t('session.delete') })) return;
        setHasFailed(false);
        setIsDeleting(true);
        try {
            await deleteSession(sessionId);
            await reload();
        } catch (error) {
            console.error('Could not delete the session:', error);
            setHasFailed(true);
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <>
            <span
                className={`material-symbols-outlined dashboard-session-open-menu-icon dashboard-session-toggle-menu-icon${isOpen ? ' is-open' : ''}`}
                onClick={onToggle}
            >
                more_vert
            </span>
            <div className={isLeaving ? 'dashboard-session-menu is-leaving' : 'dashboard-session-menu'} style={shownMenu ? { display: 'flex' } : undefined}>
                <button
                    className="dashboard-session-menu-btn"
                    disabled={isDeleting}
                    onClick={() => { onToggle(); setIsEditing(true); }}
                >
                    {t('session.edit')}
                </button>
                <button
                    className="dashboard-session-menu-btn is-danger"
                    data-session-id={sessionId}
                    disabled={isDeleting}
                    onClick={() => { void handleDelete(); }}
                >
                    {isDeleting ? t('session.deleting') : t('session.delete')}
                </button>
                {hasFailed && (
                    <p className="form-error-message" role="alert">{t('session.deleteFailed')}</p>
                )}
            </div>
            {isEditing && createPortal(
                <EditMissionModal
                    sessionId={sessionId}
                    mission={mission}
                    onSaved={onMissionChanged}
                    onClose={() => { setIsEditing(false); }}
                />,
                document.body
            )}
        </>
    );
}
