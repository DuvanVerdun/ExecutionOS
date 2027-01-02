import { useEffect, useState, type RefObject } from 'react';
import { useVisibleArea, type VisibleArea } from '../hooks/useVisibleArea';
import { getAuthLayout, type AuthLayout } from './layout';

/** Follow the visible part of the window and the height of the form, and return the phone layout that fits them. */
export function useAuthLayout(formRef: RefObject<HTMLElement | null>): VisibleArea & AuthLayout {
    const area = useVisibleArea();
    const [formHeight, setFormHeight] = useState(0);
    const layout = getAuthLayout(area.height, formHeight, area.isKeyboardOpen);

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
