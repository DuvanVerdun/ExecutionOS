import type { TranslationKey } from '../i18n/i18n';

/** The short names of the days of a week, in the order of the calendar. */
export const WEEKDAYS = [
    'streak.monday', 'streak.tuesday', 'streak.wednesday', 'streak.thursday', 'streak.friday', 'streak.saturday', 'streak.sunday'
] as const satisfies readonly TranslationKey[];
