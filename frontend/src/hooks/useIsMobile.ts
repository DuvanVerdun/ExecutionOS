import { useSyncExternalStore } from 'react';
import { MOBILE_MEDIA_QUERY } from '../config';
import { isMobileViewport } from '../lib/viewport';

/** Call `onChange` each time the window enters or leaves the mobile layout. */
function subscribe(onChange: () => void): () => void {
    const query = window.matchMedia(MOBILE_MEDIA_QUERY);
    query.addEventListener('change', onChange);
    return () => { query.removeEventListener('change', onChange); };
}

/** Return whether the window has the mobile layout, and draw again when that changes. */
export function useIsMobile(): boolean {
    return useSyncExternalStore(subscribe, isMobileViewport);
}
