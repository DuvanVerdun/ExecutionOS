import { useT } from '../i18n/i18n';
import type { CalendarState } from '../types/dashboard';
import { WEEKDAYS } from './weekdays';

/** Draw the circle of a day: full with a check after work, a ring for rest, and gray for the others. */
function DayMark({ state }: { state: CalendarState | undefined }) {
    const t = useT();
    if (state === 'work') {
        return (
            <svg className="streak-week-mark is-work" viewBox="0 0 38 38" role="img" aria-label={t('streak.legendWork')}>
                <g>
                    <circle cx="19" cy="19" r="19" />
                    <path d="M12.5 19.5 17 24l9-9.5" />
                </g>
            </svg>
        );
    }
    if (state === 'rest') {
        return (
            <svg className="streak-week-mark is-rest" viewBox="0 0 38 38" role="img" aria-label={t('streak.legendRest')}>
                <circle cx="19" cy="19" r="17.5" />
            </svg>
        );
    }
    return (
        <svg className="streak-week-mark" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="19" />
        </svg>
    );
}

/** Draw the days of this week, from Monday to Sunday. Today, the last day with work, is gray until its mark pops in. */
export function StreakWeek({ week }: { week: readonly CalendarState[] }) {
    const t = useT();
    const today = week.lastIndexOf('work');
    return (
        <ul className="streak-week">
            {WEEKDAYS.map(/** Draw a day. */ (weekday, index) => (
                <li key={weekday} className={index === today ? 'streak-week-day is-today' : 'streak-week-day'}>
                    <span>{t(weekday)}</span>
                    <DayMark state={week[index]} />
                </li>
            ))}
        </ul>
    );
}
