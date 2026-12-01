import { MOBILE_MEDIA_QUERY } from '../config';

/** Scroll to the top of the page when the window has the mobile layout, where every screen is a long page. */
export function scrollToTopOnMobile(): void {
    if (window.matchMedia(MOBILE_MEDIA_QUERY).matches) window.scrollTo(0, 0);
}
