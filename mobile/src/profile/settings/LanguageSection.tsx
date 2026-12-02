import { languageStore, setLanguage, useT, type Language } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { SettingsChoice } from './PrivacySection';
import { SettingsChoices, SettingsForm, SettingsHeading } from './SettingsParts';

/** The languages the user can choose, each written in its own language. */
const LANGUAGE_OPTIONS = [
    { language: 'es', name: 'Español' },
    { language: 'en', name: 'English' }
] as const satisfies readonly { language: Language; name: string }[];

/** Draw the choice of the language of the app. */
export function LanguageSection() {
    const t = useT();
    const { language } = useStore(languageStore);
    return (
        <SettingsForm>
            <SettingsHeading text={t('settings.languageText')} title={t('settings.language')} />
            <SettingsChoices>
                {LANGUAGE_OPTIONS.map(/** Draw the choice of one language. */ (option) => (
                    <SettingsChoice key={option.language} isChecked={option.language === language} title={option.name} onChoose={() => { void setLanguage(option.language); }} />
                ))}
            </SettingsChoices>
        </SettingsForm>
    );
}
