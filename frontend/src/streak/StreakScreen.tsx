import { useT } from '../i18n/i18n';
import { withCssVariables } from '../lib/css';
import { useStore } from '../lib/store';
import { Screen } from '../shared/Screen';
import { continueFromStreakCelebration, streakCelebrationStore } from './celebration';
import { Flame } from './Flame';
import { StreakWeek } from './StreakWeek';

/** One place of the number on screen, such as the tens. `previous` is the digit it rolls away from, and null when it does not change. */
interface Place {
    place: number;
    digit: string;
    previous: string | null;
}

/** Line up the digits of both numbers from the right, and mark the places where the digit changes. */
function placesOf(from: number, to: number): Place[] {
    const before = String(from);
    const after = String(to);
    return Array.from(after, /** Describe one place of the new number. */ (digit, index) => {
        const place = after.length - 1 - index;
        const previous = before.at(-1 - place) ?? '';
        return { place, digit, previous: previous === digit ? null : previous };
    });
}

/** Return the size of the flame for a streak, from 0 to 1. It is small on day 1 and whole from day 10. */
function getFlameScale(streak: number): number {
    return Math.min(1, 0.6 + streak * 0.04);
}

/** Draw the streak number. Each digit that changes rolls up, the units first and the next places an instant after. */
function StreakNumber({ from, to }: { from: number; to: number }) {
    return (
        <p className="streak-number" role="img" aria-label={String(to)}>
            {placesOf(from, to).map(/** Draw one place. */ ({ place, digit, previous }) => (
                <span key={place} className="streak-digit" style={withCssVariables({}, { '--place': String(place) })}>
                    {previous !== null && <span className="streak-digit-previous" aria-hidden="true">{previous}</span>}
                    <span className={previous === null ? undefined : 'streak-digit-next'} aria-hidden="true">{digit}</span>
                </span>
            ))}
        </p>
    );
}

/** Draw the screen that celebrates the first session of the day: the flame over the streak that rolls to its new number, the days of this week, and a promise to come back. */
export function StreakScreen() {
    const t = useT();
    const { celebration } = useStore(streakCelebrationStore);
    if (celebration === null) return null;
    const { from, to, week, pledge } = celebration;
    const nextDay = to + 1;

    return (
        <Screen name="streak" className="streak-screen">
            <div className="streak-celebration">
                <Flame scale={getFlameScale(to)} />
                <div className="streak-details">
                    <StreakNumber from={from} to={to} />
                    <p className="streak-label">{to === 1 ? t('streak.celebration.dayOne') : t('streak.celebration.dayOther')}</p>
                    <div className="streak-message">
                        <p>{to === 1 ? t('streak.celebration.started') : t('streak.celebration.continued')}</p>
                        <p>{t('streak.celebration.comeBack', { nextDay })}</p>
                    </div>
                    <StreakWeek week={week} />
                    <button type="button" id="streak-continue-btn" className="streak-continue-btn" onClick={continueFromStreakCelebration}>
                        {pledge.say(nextDay)}
                    </button>
                </div>
            </div>
        </Screen>
    );
}
