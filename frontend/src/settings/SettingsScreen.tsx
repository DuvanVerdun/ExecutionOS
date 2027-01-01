import { useState } from 'react';
import { handleLogout } from '../auth/logout';
import { languageStore, setLanguage, useT, type Language } from '../i18n/i18n';
import { useStoreSelector } from '../lib/store';
import { Header } from '../shared/Header';
import { Screen } from '../shared/Screen';
import { LanguageIcon } from './LanguageIcon';
import { PasswordModal } from './PasswordModal';

/** The languages to choose from, each written in its own language. */
const LANGUAGE_OPTIONS = [
    { language: 'es', name: 'Español' },
    { language: 'en', name: 'English' }
] as const satisfies readonly { language: Language; name: string }[];

/** Draw the Settings screen of the mobile layout: the language, the password and the logout. */
export function SettingsScreen() {
    const t = useT();
    const current = useStoreSelector(languageStore, /** Read the language. */ (state) => state.language);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    return (
        <Screen name="settings" className="settings-screen">
            <Header screen="settings" className="plan-header" />

            <div className="settings-content">
                <section className="settings-card">
                    <div className="settings-card-header">
                        <span className="settings-card-badge"><LanguageIcon /></span>
                        <h2 className="settings-card-title">{t('settings.language')}</h2>
                    </div>
                    <div className="settings-options" role="group" aria-label={t('header.chooseLanguage')}>
                        {LANGUAGE_OPTIONS.map(/** Draw one language. */ (option) => (
                            <button
                                key={option.language}
                                type="button"
                                className="settings-option"
                                aria-pressed={option.language === current}
                                onClick={() => { setLanguage(option.language); }}
                            >
                                {option.name}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="settings-card">
                    <button type="button" className="settings-menu-btn" onClick={() => { setIsChangingPassword(true); }}>
                        {t('settings.changePassword')}
                    </button>
                    <button type="button" className="settings-menu-btn is-danger" onClick={() => { void handleLogout('settings'); }}>
                        {t('header.logout')}
                    </button>
                </section>
            </div>

            {isChangingPassword && <PasswordModal onClose={() => { setIsChangingPassword(false); }} />}
        </Screen>
    );
}
