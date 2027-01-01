export const SCREEN_NAMES = [
    'loading', 'register', 'login', 'plan', 'focus', 'review', 'streak', 'dashboard', 'settings'
] as const;

export type ScreenName = typeof SCREEN_NAMES[number];

/** Screens with the header and the navigation. Only the mobile layout has a Settings screen. The desktop layout has a menu in the header instead. */
export type HeaderScreenName = 'plan' | 'dashboard' | 'settings';

/** Report whether a string is the name of a screen. */
export function isScreenName(value: string | undefined): value is ScreenName {
    return SCREEN_NAMES.some(/** Compare with one known screen name. */ (name) => name === value);
}

/** Report whether a string is the name of a screen with a header. */
export function isHeaderScreenName(value: string | undefined): value is HeaderScreenName {
    return value === 'plan' || value === 'dashboard' || value === 'settings';
}

/** The navigation buttons of the desktop header, in order. */
export const NAVIGATION_SCREENS: readonly HeaderScreenName[] = ['plan', 'dashboard'];

/** The buttons of the bottom navigation of the mobile layout, in order. */
export const MOBILE_NAVIGATION_SCREENS: readonly HeaderScreenName[] = [...NAVIGATION_SCREENS, 'settings'];
