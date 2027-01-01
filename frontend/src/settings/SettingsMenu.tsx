import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { handleLogout } from '../auth/logout';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useLeaving } from '../hooks/useLeaving';
import { useT } from '../i18n/i18n';
import { LanguageToggle } from '../shared/LanguageToggle';
import type { HeaderScreenName } from '../types/screens';
import { PasswordModal } from './PasswordModal';
import { SettingsIcon } from './SettingsIcon';

/** Draw the settings button of the header and its menu: language, password and logout. */
export function SettingsMenu({ screen }: { screen: HeaderScreenName }) {
    const t = useT();
    const [isOpen, setIsOpen] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const { shown: shownMenu, isLeaving } = useLeaving(isOpen ? true : null);

    useDocumentEvent('click', /** Close the menu on outside clicks. */ (event) => {
        const container = containerRef.current;
        if (container && !event.composedPath().includes(container)) setIsOpen(false);
    }, isOpen);

    useDocumentEvent('keydown', /** Close the menu with Escape. */ (event) => {
        if (event.key === 'Escape') setIsOpen(false);
    }, isOpen);

    return (
        <div ref={containerRef} className="settings-container">
            <button
                type="button"
                id={`${screen}-settings-btn`}
                className="settings-btn"
                aria-label={t('settings.title')}
                aria-expanded={isOpen}
                onClick={() => { setIsOpen(!isOpen); }}
            >
                <SettingsIcon />
            </button>
            {shownMenu && (
                <div className={isLeaving ? 'settings-menu is-leaving' : 'settings-menu'}>
                    <div className="settings-menu-row">
                        <span>{t('settings.language')}</span>
                        <LanguageToggle />
                    </div>
                    <button type="button" className="settings-menu-btn" onClick={() => { setIsOpen(false); setIsChangingPassword(true); }}>
                        {t('settings.changePassword')}
                    </button>
                    <button type="button" className="settings-menu-btn is-danger" onClick={() => { setIsOpen(false); void handleLogout(screen); }}>
                        {t('header.logout')}
                    </button>
                </div>
            )}
            {isChangingPassword && createPortal(<PasswordModal onClose={() => { setIsChangingPassword(false); }} />, document.body)}
        </div>
    );
}
