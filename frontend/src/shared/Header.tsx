import { useRef, type ReactElement } from 'react';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useT, type TranslationKey } from '../i18n/i18n';
import { useStore } from '../lib/store';
import { SettingsMenu } from '../settings/SettingsMenu';
import { StreakPopup } from '../streak/StreakPopup';
import { closeStreakPopup, streakStore, toggleStreakPopup } from '../streak/streak';
import { NAVIGATION_SCREENS, type HeaderScreenName } from '../types/screens';
import { goToHeaderScreen } from './header-navigation';
import { DashboardIcon, PlanIcon } from './NavIcons';

const NAVIGATION_LABELS = {
    plan: 'nav.plan',
    dashboard: 'nav.dashboard'
} as const satisfies Record<HeaderScreenName, TranslationKey>;

/** The icon of each navigation button. Only the mobile layout shows them, in place of the text. */
const NAVIGATION_ICONS = {
    plan: PlanIcon,
    dashboard: DashboardIcon
} as const satisfies Record<HeaderScreenName, () => ReactElement>;

interface HeaderProps {
    screen: HeaderScreenName;
    /** The classes of the header element. */
    className: string;
}

/** Draw the header of a screen: the wordmark, the navigation, the streak and the settings. On mobile the stylesheet moves the navigation to the bottom and shows icons instead of text. */
export function Header({ screen, className }: HeaderProps) {
    const t = useT();
    const { openScreen: openStreakScreen, currentStreak } = useStore(streakStore);
    const streakButtonRef = useRef<HTMLButtonElement>(null);
    const streakPopupRef = useRef<HTMLDivElement>(null);
    const isStreakOpen = openStreakScreen === screen;

    useDocumentEvent('click', /** Close the consistency calendar on outside clicks. */ (event) => {
        if (openStreakScreen === null) return;
        const clickPath = event.composedPath();
        const popup = streakPopupRef.current;
        const button = streakButtonRef.current;
        if ((popup && clickPath.includes(popup)) || (button && clickPath.includes(button))) return;
        closeStreakPopup();
    });

    return (
        <header className={className}>
            <h1 className="wordmark">ExecutionOS</h1>
            <nav className="header-nav">
                {NAVIGATION_SCREENS.map(/** Draw a navigation button. The one of the current screen is marked. */ (target) => {
                    const Icon = NAVIGATION_ICONS[target];
                    return (
                        <button
                            key={target}
                            type="button"
                            className="header-nav-btn"
                            aria-current={target === screen ? 'page' : undefined}
                            onClick={() => { void goToHeaderScreen(target, screen); }}
                        >
                            <Icon />
                            <span className="header-nav-label">{t(NAVIGATION_LABELS[target])}</span>
                        </button>
                    );
                })}
            </nav>
            <div className="streak-container">
                <button
                    ref={streakButtonRef}
                    type="button"
                    id={`${screen}-streak-btn`}
                    className="streak-btn"
                    aria-label={t('header.openStreak')}
                    aria-expanded={isStreakOpen}
                    onClick={() => { toggleStreakPopup(screen); }}
                >
                    {`🔥 ${currentStreak ?? '—'}`}
                </button>

                <div
                    ref={streakPopupRef}
                    id={`${screen}-streak-popup`}
                    className="streak-popup"
                    style={{ display: isStreakOpen ? 'block' : 'none' }}
                >
                    <StreakPopup screen={screen} />
                </div>
            </div>
            <SettingsMenu screen={screen} />
        </header>
    );
}
