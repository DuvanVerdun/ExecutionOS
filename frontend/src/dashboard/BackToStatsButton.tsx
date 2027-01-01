import { useEffect, useEffectEvent, useLayoutEffect, useState, type RefObject } from 'react';
import { useT } from '../i18n/i18n';
import { getElement } from '../lib/dom';

/** Return to Stats below the sticky header, respecting reduced motion. */
function scrollBackToStats(summary: HTMLElement | null): void {
    if (!summary) return;
    const header = getElement('.dashboard-header', HTMLElement);
    const top = window.scrollY + summary.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 24;
    summary.focus({ preventScroll: true });
    window.scrollTo({
        top: Math.max(0, top),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
}

interface BackToStatsButtonProps {
    /** What holds the session history. The button shows once its first day reaches the top of the window. */
    listRef: RefObject<HTMLDivElement | null>;
    /** Where the button goes back to. */
    summaryRef: RefObject<HTMLElement | null>;
}

/** Draw the shortcut from the session history back to the numbers of the period. */
export function BackToStatsButton({ listRef, summaryRef }: BackToStatsButtonProps) {
    const t = useT();
    const [isDisabled, setIsDisabled] = useState(true);

    /** Show the shortcut when session history reaches the top of the viewport. */
    const update = useEffectEvent((): void => {
        const firstCard = listRef.current?.querySelector('.dashboard-session-card');
        setIsDisabled(
            !firstCard
            || firstCard.getClientRects().length === 0
            || firstCard.getBoundingClientRect().top > 0
        );
    });

    useLayoutEffect(() => {
        update();
    });

    useEffect(() => {
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, []);

    return (
        <button
            type="button"
            id="dashboard-back-to-stats-btn"
            className="normal-button dashboard-back-to-stats"
            aria-label={t('dashboard.backToStats')}
            title={t('dashboard.backToStats')}
            aria-hidden={isDisabled}
            disabled={isDisabled}
            onClick={() => { scrollBackToStats(summaryRef.current); }}
        >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="m6 12 6-6 6 6M12 6v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    );
}
