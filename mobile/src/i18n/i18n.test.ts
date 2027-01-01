import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import { en } from './en';
import { DEFAULT_LANGUAGE, getLocale, languageStore, loadLanguage, setLanguage, t, translate, useT } from './i18n';

/** Return the language the app shows after reading the one saved on the phone, starting from the default. */
async function languageAfterLoading(): Promise<string> {
    languageStore.set({ language: DEFAULT_LANGUAGE });
    await loadLanguage();
    return languageStore.get().language;
}

describe('t', () => {
    it('returns the English text of a key', () => {
        expect(t('common.retry')).toBe('Retry');
    });

    it('fills the slots of a text', () => {
        expect(t('review.target', { time: '25m' })).toBe('Target: 25m');
    });
});

describe('the language', () => {
    it('is Spanish when nobody chose a language', async () => {
        expect(DEFAULT_LANGUAGE).toBe('es');
        expect(await languageAfterLoading()).toBe('es');
    });

    it('remembers the language that was chosen, on this phone', async () => {
        await setLanguage('en');
        expect(await languageAfterLoading()).toBe('en');
    });

    it('ignores a saved language it does not know', async () => {
        await AsyncStorage.setItem('executionOS_language', 'fr');
        expect(await languageAfterLoading()).toBe('es');
    });

    it('sets the locale of dates', async () => {
        expect(getLocale()).toBe('en-US');
        await setLanguage('es');
        expect(getLocale()).toBe('es');
    });

    it('can translate to a language other than the one on screen', async () => {
        await setLanguage('es');
        expect(translate('en', 'common.retry')).toBe('Retry');
        expect(t('common.retry')).not.toBe('Retry');
    });
});

describe('useT', () => {
    it('makes a component render again when the language changes', async () => {
        const { result } = await renderHook(() => useT()('common.retry'));
        expect(result.current).toBe('Retry');
        await act(() => setLanguage('es'));
        expect(result.current).toBe(translate('es', 'common.retry'));
    });
});

describe('the keys', () => {
    it('are named feature.name', () => {
        for (const key of Object.keys(en)) expect(key).toMatch(/^[a-z]+(\.[a-zA-Z]+)+$/);
    });

    it('all have a text', () => {
        for (const text of Object.values(en)) expect(text.trim()).not.toBe('');
    });
});
