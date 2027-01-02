import { useEffect, useState } from 'react';

/** A window this much taller than its visible part has the keyboard open. */
const MIN_KEYBOARD_HEIGHT_PX = 120;

/** The part of the window that the keyboard leaves visible. */
export interface VisibleArea {
    top: number;
    height: number;
    isKeyboardOpen: boolean;
}

/** Measure the visible part of the window. A page that the user zoomed in keeps its whole height. */
function readVisibleArea(): VisibleArea {
    const viewport = window.visualViewport;
    if (viewport === null) return { top: 0, height: window.innerHeight, isKeyboardOpen: false };
    const height = Math.round(viewport.height * viewport.scale);
    const isZoomed = viewport.scale > 1.01;
    return { top: isZoomed ? 0 : viewport.offsetTop, height, isKeyboardOpen: window.innerHeight - height > MIN_KEYBOARD_HEIGHT_PX };
}

/** Return the visible part of the window, and draw again when it changes. */
export function useVisibleArea(): VisibleArea {
    const [area, setArea] = useState(readVisibleArea);

    useEffect(() => {
        const viewport = window.visualViewport;
        /** Read the visible part again. */
        function update(): void {
            setArea(readVisibleArea());
        }
        window.addEventListener('resize', update);
        viewport?.addEventListener('resize', update);
        viewport?.addEventListener('scroll', update);
        return () => {
            window.removeEventListener('resize', update);
            viewport?.removeEventListener('resize', update);
            viewport?.removeEventListener('scroll', update);
        };
    }, []);

    return area;
}
