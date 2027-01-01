import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useKeepInWindow } from '../hooks/useKeepInWindow';
import { useLeaving } from '../hooks/useLeaving';
import { useT, type TranslationKey } from '../i18n/i18n';
import { at } from '../lib/arrays';
import { formatLocalDate, formatMonthAndYear, parseLocalDate } from '../lib/dates';
import { useStore } from '../lib/store';
import type { CalendarDay } from '../types/dashboard';
import type { HeaderScreenName } from '../types/screens';
import { DaySummaryContent } from './DaySummaryContent';
import { loadStreak, shiftStreakMonth, streakStore } from './streak';

const WEEKDAYS = [
    'streak.monday', 'streak.tuesday', 'streak.wednesday', 'streak.thursday', 'streak.friday', 'streak.saturday', 'streak.sunday'
] as const satisfies readonly TranslationKey[];

const LEGEND = [
    { state: 'work', label: 'streak.legendWork' },
    { state: 'rest', label: 'streak.legendRest' },
    { state: 'today', label: 'streak.legendToday' }
] as const satisfies readonly { state: string; label: TranslationKey }[];

/** The day under the mouse, and the point above it where its summary card hangs. */
interface HoveredDay {
    day: CalendarDay;
    x: number;
    y: number;
}

/**
 * Draw the summary card of a day: its sessions and its time.
 * It is drawn in the page body, because the calendar popup clips and blurs everything inside it.
 */
function DaySummaryCard({ hovered, isLeaving }: { hovered: HoveredDay; isLeaving: boolean }) {
    const { day } = hovered;
    const cardRef = useRef<HTMLDivElement>(null);
    useKeepInWindow(cardRef);
    return createPortal(
        <div ref={cardRef} className={isLeaving ? 'streak-day-summary is-leaving' : 'streak-day-summary'} role="tooltip" style={{ left: hovered.x, top: hovered.y }}>
            <DaySummaryContent day={day} detailClassName="streak-day-summary-detail" />
        </div>,
        document.body
    );
}

/** Build the consistency calendar and its month navigation controls. */
export function StreakPopup({ screen }: { screen: HeaderScreenName }) {
    const t = useT();
    const { view, calendar, restDaysRemaining, totalWorkedDays, openScreen } = useStore(streakStore);
    const [hovered, setHovered] = useState<HoveredDay | null>(null);
    const { shown: shownDay, isLeaving } = useLeaving(openScreen === screen ? hovered : null);
    if (view === 'idle') return null;

    const isLoading = view === 'loading';
    const title = formatMonthAndYear(parseLocalDate(`${calendar.month}-01`));

    const header = (
        <div className="streak-calendar-header">
            <button type="button" aria-label={t('streak.previousMonth')} onClick={() => { shiftStreakMonth(-1); }}>{'<'}</button>
            <p>{title}</p>
            <button type="button" aria-label={t('streak.nextMonth')} onClick={() => { shiftStreakMonth(1); }}>{'>'}</button>
        </div>
    );

    if (view === 'failed') {
        return (
            <>
                {header}
                <div className="streak-calendar-error">
                    <p role="alert">{t('streak.loadFailed')}</p>
                    <button type="button" className="normal-button" onClick={() => { void loadStreak(); }}>{t('common.retry')}</button>
                </div>
            </>
        );
    }

    const firstDay = parseLocalDate(at(calendar.days, 0).date);
    const today = formatLocalDate(new Date());
    const emptyCellsBeforeFirstDay = (firstDay.getDay() + 6) % 7;

    return (
        <>
            {header}
            <div
                className="streak-calendar"
                aria-busy={isLoading}
                aria-label={isLoading ? t('streak.loading') : undefined}
            >
                {WEEKDAYS.map(/** Draw a weekday heading. */ (weekday) => <span key={weekday}>{t(weekday)}</span>)}
                {Array.from({ length: emptyCellsBeforeFirstDay }, /** Draw an empty cell before the first day. */ (_, index) => <span key={`empty-${index}`} />)}
                {calendar.days.map(/** Draw a day with its work, rest, today, or neutral state, dimmed when it has not come yet. */ (day) => {
                    const visualState = day.state === 'work' || day.state === 'rest' || day.state === 'today' ? day.state : 'neutral';
                    return (
                        <span
                            key={day.date}
                            className={`streak-calendar-day streak-calendar-day-${visualState}${day.date > today ? ' is-future' : ''}`}
                            aria-hidden={isLoading ? true : undefined}
                            onMouseEnter={isLoading ? undefined : (event) => {
                                const box = event.currentTarget.getBoundingClientRect();
                                setHovered({ day, x: box.left + box.width / 2, y: box.top });
                            }}
                            onMouseLeave={() => { setHovered(null); }}
                        >
                            {parseLocalDate(day.date).getDate()}
                        </span>
                    );
                })}
            </div>
            {shownDay !== null && <DaySummaryCard key={shownDay.day.date} hovered={shownDay} isLeaving={isLeaving} />}
            {isLoading ? (
                <div className="dashboard-skeleton streak-calendar-loading-footer" aria-hidden="true" />
            ) : (
                <>
                    <div className="streak-calendar-footer">
                        <div className="streak-calendar-legend">
                            {LEGEND.map(/** Draw a legend entry. */ ({ state, label }) => (
                                <div key={state}>
                                    <span className={`streak-calendar-legend-marker streak-calendar-day-${state}`} aria-hidden="true" />
                                    <span>{t(label)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="streak-calendar-total">
                            <p className="streak-calendar-total-value">{totalWorkedDays ?? '—'}</p>
                            <p className="streak-calendar-total-label">{t('streak.totalDays')}</p>
                        </div>
                    </div>
                    <p className="streak-calendar-rest-days">
                        {restDaysRemaining === 1 ? t('streak.restDaysOne') : t('streak.restDaysOther', { count: restDaysRemaining })}
                    </p>
                </>
            )}
        </>
    );
}
