import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, useStoreSelector } from '@/lib/store';
import { en } from './en';
import { es } from './es';

/** The languages the app can show. */
export type Language = 'en' | 'es';

/** Every text in the app has a key. The English dictionary decides which keys exist. */
export type TranslationKey = keyof typeof en;

/** The names of the `{slots}` inside a text. */
type Slots<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}` ? Name | Slots<Rest> : never;

/** The keys whose texts have no `{slots}`, so they need nothing besides themselves. */
export type PlainTranslationKey = { [Key in TranslationKey]: [Slots<(typeof en)[Key]>] extends [never] ? Key : never }[TranslationKey];

/** What a key needs besides itself: nothing, or the values for its slots. */
type TranslationArguments<Key extends TranslationKey> = [Slots<(typeof en)[Key]>] extends [never]
    ? []
    : [values: Record<Slots<(typeof en)[Key]>, string | number>];

/** The language the app shows when nobody chose one. */
export const DEFAULT_LANGUAGE: Language = 'es';

const LANGUAGE_STORAGE_KEY = 'executionOS_language';

/** The language the app shows now. */
export const languageStore = createStore<{ language: Language }>({ language: DEFAULT_LANGUAGE });

const dictionaries: Record<Language, Partial<Record<TranslationKey, string>>> = { en, es };

/** Put the values into the `{slots}` of a text. */
function fillSlots(text: string, values: Record<string, string | number> | undefined): string {
    if (values === undefined) return text;
    return text.replace(/\{(\w+)\}/g, /** Replace one slot with its value. */ (slot: string, name: string) => String(values[name] ?? slot));
}

/** Return the text of a key in a language. A text missing in that language falls back to English. */
export function translate<Key extends TranslationKey>(language: Language, key: Key, ...values: TranslationArguments<Key>): string {
    const text = dictionaries[language][key] ?? en[key];
    return fillSlots(text, values[0]);
}

/** Return the text of a key in the language the app shows now. Use it in code that is not a component. */
export function t<Key extends TranslationKey>(key: Key, ...values: TranslationArguments<Key>): string {
    return translate(languageStore.get().language, key, ...values);
}

/** Return the `t` of one language. */
function createTranslator(language: Language): typeof t {
    return (key, ...values) => translate(language, key, ...values);
}

const translators: Record<Language, typeof t> = { en: createTranslator('en'), es: createTranslator('es') };

/**
 * Return `t` in a component. The component renders again when the language changes.
 * Each language has its own function, so code that remembers the result of `t` (like the React Compiler does) sees the change.
 */
export function useT(): typeof t {
    return translators[useStoreSelector(languageStore, /** Read the language. */ (state) => state.language)];
}

/** Show the language that was chosen on this phone. Without a choice, the default stays. */
export async function loadLanguage(): Promise<void> {
    try {
        const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored === 'en' || stored === 'es') languageStore.set({ language: stored });
    } catch {
        return;
    }
}

/** Change the language the app shows, and remember it on this phone. */
export async function setLanguage(language: Language): Promise<void> {
    languageStore.set({ language });
    try {
        await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
        return;
    }
}

/** Return the locale that dates and numbers follow in the language the app shows now. */
export function getLocale(): string {
    return languageStore.get().language === 'es' ? 'es' : 'en-US';
}
