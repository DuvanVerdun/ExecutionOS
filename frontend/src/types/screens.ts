export const SCREEN_NAMES = [
    'loading', 'register', 'login', 'plan', 'focus', 'review', 'streak', 'dashboard'
] as const;

export type ScreenName = typeof SCREEN_NAMES[number];

/** Screens with the header: the navigation, the streak and the settings. */
export type HeaderScreenName = 'plan' | 'dashboard';

/** Report whether a string is the name of a screen. */
export function isScreenName(value: string | undefined): value is ScreenName {
    return SCREEN_NAMES.some(/** Compare with one known screen name. */ (name) => name === value);
}

/** Report whether a string is the name of a screen with a header. */
export function isHeaderScreenName(value: string | undefined): value is HeaderScreenName {
    return value === 'plan' || value === 'dashboard';
}

/** The navigation buttons of a header, in order. */
export const NAVIGATION_SCREENS: readonly HeaderScreenName[] = ['plan', 'dashboard'];
