import { useEffect, useState, type RefObject } from 'react';
import { getAuthLayout, type AuthLayout } from './layout';

/** A window this much taller than its visible part has the keyboard open. */
const MIN_KEYBOARD_HEIGHT_PX = 120;

/** The part of the window that the keyboard leaves visible. */
interface VisibleArea {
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

/** Follow the visible part of the window and the height of the form, and return the phone layout that fits them. */
export function useAuthLayout(formRef: RefObject<HTMLElement | null>): VisibleArea & AuthLayout {
    const [area, setArea] = useState(readVisibleArea);
    const [formHeight, setFormHeight] = useState(0);
    const layout = getAuthLayout(area.height, formHeight, area.isKeyboardOpen);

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

    useEffect(() => {
        const form = formRef.current;
        if (form === null) return undefined;
        const observer = new ResizeObserver(() => { setFormHeight(form.offsetHeight); });
        observer.observe(form);
        return () => { observer.disconnect(); };
    }, [formRef]);

    useEffect(() => {
        if (area.isKeyboardOpen) document.activeElement?.scrollIntoView({ block: 'nearest' });
    }, [area.height, area.isKeyboardOpen, layout.flame, layout.hasHeader]);

    return { ...area, ...layout };
}
