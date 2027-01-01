import { useEffect, useState } from 'react';
import { PANEL_ANIMATION_MS } from '../config';

/**
 * Keep a menu or a card that closed on the screen while it leaves.
 * Give it what there is to show, or null when it is closed. Return what to draw, and whether it is leaving.
 */
export function useLeaving<T>(value: T | null): { shown: T | null; isLeaving: boolean } {
    const [last, setLast] = useState(value);
    if (value !== null && value !== last) setLast(value);
    const isLeaving = value === null && last !== null;

    useEffect(() => {
        if (!isLeaving) return undefined;
        const timer = setTimeout(/** Take it off the screen. */ () => { setLast(null); }, PANEL_ANIMATION_MS);
        return () => { clearTimeout(timer); };
    }, [isLeaving]);

    return { shown: value ?? last, isLeaving };
}
