import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { useT } from '../i18n/i18n';
import { withCssVariables } from '../lib/css';
import { isMobileViewport } from '../lib/viewport';
import { LanguageToggle } from '../shared/LanguageToggle';
import { navigateTo } from '../shared/navigation';

/** How many pixels of scrolling it takes for the header background to appear completely. */
const BACKGROUND_SCROLL_RANGE = 120;

/** The height that the register button of the mobile header takes at the bottom of the window: the button and the space around it. */
const MOBILE_CTA_ZONE_PX = 88;

/** What the header shows: how visible its background is, whether it offers the register button, and whether the page reached the register button of its last section (mobile only). */
interface HeaderView {
    background: number;
    isRegisterShown: boolean;
    isAtEnd: boolean;
}

const RESTING_VIEW: HeaderView = { background: 0, isRegisterShown: false, isAtEnd: false };

interface LandingHeaderProps {
    /** The register button of the first section. The header offers its own once the page has scrolled past it. */
    heroCtaRef: RefObject<HTMLButtonElement | null>;
    /** The register button of the last section. On mobile the header gives its own up once this one is above it. */
    finalCtaRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Draw the header of the Landing: the wordmark, and Log in.
 * Its background and shadow fade in as the page scrolls. Once the register button of the first section is behind the header, the header offers one.
 * On mobile that button floats at the bottom of the window over a fade, and gives way to the button of the last section when the page gets there.
 */
export function LandingHeader({ heroCtaRef, finalCtaRef }: LandingHeaderProps) {
    const t = useT();
    const headerRef = useRef<HTMLElement>(null);
    const [view, setView] = useState(RESTING_VIEW);

    const measure = useEffectEvent(() => {
        const pageButton = heroCtaRef.current;
        const header = headerRef.current;
        const isRegisterShown = pageButton !== null && header !== null
            && pageButton.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
        const finalButton = finalCtaRef.current;
        const isAtEnd = isMobileViewport() && finalButton !== null
            && finalButton.getBoundingClientRect().top < window.innerHeight - MOBILE_CTA_ZONE_PX;
        const background = Math.min(1, Math.max(0, window.scrollY / BACKGROUND_SCROLL_RANGE));
        setView(/** Keep the view that is already drawn when nothing changed. */ (current) => (
            current.background === background && current.isRegisterShown === isRegisterShown && current.isAtEnd === isAtEnd
                ? current
                : { background, isRegisterShown, isAtEnd }
        ));
    });

    useEffect(() => {
        let frame = 0;
        /** Measure once per screen frame, however many scroll events come. */
        const schedule = (): void => {
            if (frame !== 0) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                measure();
            });
        };
        schedule();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <header
            ref={headerRef}
            className={view.isAtEnd ? 'landing-header is-at-end' : 'landing-header'}
            style={withCssVariables({}, { '--header-background': String(view.background) })}
        >
            <p className="landing-wordmark">ExecutionOS</p>
            <div className={view.isRegisterShown ? 'landing-cta-fade is-shown' : 'landing-cta-fade'} aria-hidden="true"></div>
            <button
                type="button"
                className={view.isRegisterShown ? 'landing-header-cta is-shown' : 'landing-header-cta'}
                inert={!view.isRegisterShown || view.isAtEnd}
                onClick={() => { navigateTo('register', 'landing'); }}
            >
                {t('landing.cta.start')}
            </button>
            <button type="button" className="landing-login-btn" onClick={() => { navigateTo('login', 'landing'); }}>
                {t('landing.header.login')}
            </button>
            <LanguageToggle />
        </header>
    );
}
