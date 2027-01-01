import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The height of the header, without the status bar. */
export const HEADER_HEIGHT = 56;

/** The height of the navigation bar, and the space under it. */
export const NAVIGATION_HEIGHT = 56;
export const NAVIGATION_OFFSET = 12;

/** Return the space that the header and the navigation bar cover. The content of a screen scrolls under both, and is padded by this space so nothing stays hidden. */
export function useBarSpace(): { top: number; bottom: number } {
    const insets = useSafeAreaInsets();
    return {
        top: insets.top + HEADER_HEIGHT,
        bottom: insets.bottom + NAVIGATION_OFFSET + NAVIGATION_HEIGHT
    };
}
