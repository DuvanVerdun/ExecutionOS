import { fittingFontSize } from './motion';

/** The sizes of Focus, which depend on the window. */
export interface FocusSizes {
    /** The width of the ring. */
    ring: number;
    /** The width of the texts inside the ring. */
    inside: number;
    /** The font size of the running time. */
    time: number;
}

/** Return the sizes of Focus in a window, where the running time fits on one line. */
export function getFocusSizes(window: { width: number; height: number }, time: string): FocusSizes {
    const ring = Math.min(window.width - 32, window.height * 0.7, 480);
    const inside = ring * 0.66;
    return { ring, inside, time: fittingFontSize(time, ring * 0.2, inside) };
}
