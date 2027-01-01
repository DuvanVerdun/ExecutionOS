/** The heights of the phone layout around the form, in pixels. The stylesheet of the web and the styles of the Android app draw them. */
const HEADER_HEIGHT = 64;
const TITLE_AND_GAPS_HEIGHT = 107;
const FLAME_ROW_AND_GAPS_HEIGHT = 104;

/** The smallest flame that goes above the title. A smaller one goes beside it. */
const MIN_FLAME_HEIGHT = 96;

export interface AuthLayout {
    /** Where the flame stands: above the title, or to the left of it when the height is short. */
    flame: 'above' | 'beside';
    hasHeader: boolean;
    /** The height left for the flame above the title. */
    flameRoom: number;
}

/** Choose how the phone layout of Login and Register fits a height. While the keyboard is open, the header leaves when the form needs its room. */
export function getAuthLayout(height: number, formHeight: number, isKeyboardOpen: boolean): AuthLayout {
    const flameRoom = height - formHeight - HEADER_HEIGHT - TITLE_AND_GAPS_HEIGHT;
    if (flameRoom >= MIN_FLAME_HEIGHT) return { flame: 'above', hasHeader: true, flameRoom };
    const fitsWithHeader = height >= HEADER_HEIGHT + FLAME_ROW_AND_GAPS_HEIGHT + formHeight;
    return { flame: 'beside', hasHeader: !isKeyboardOpen || fitsWithHeader, flameRoom };
}
