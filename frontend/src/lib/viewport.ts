import { MOBILE_MEDIA_QUERY } from '../config';

/** Return whether the window has the mobile layout now. */
export function isMobileViewport(): boolean {
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

/** Scroll to the top of the page when the window has the mobile layout, where every screen is a long page. */
export function scrollToTopOnMobile(): void {
    if (isMobileViewport()) window.scrollTo(0, 0);
}
