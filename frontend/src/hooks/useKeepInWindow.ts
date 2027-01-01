import { useLayoutEffect, type RefObject } from 'react';

/** The space that a floating card keeps from the edges of the window. */
const CARD_MARGIN_PX = 8;

/**
 * Keep a card that hangs centered above a point inside the window. A point near an edge of a narrow window would push the card out of it, so the card slides back in.
 * The slide is written to `--tooltip-shift`, which only the mobile layout of the stylesheets uses.
 */
export function useKeepInWindow(cardRef: RefObject<HTMLElement | null>): void {
    useLayoutEffect(() => {
        const card = cardRef.current;
        if (card === null) return;
        const currentShift = Number.parseFloat(card.style.getPropertyValue('--tooltip-shift')) || 0;
        const box = card.getBoundingClientRect();
        const center = box.left + box.width / 2 - currentShift;
        const halfWidth = card.offsetWidth / 2;
        const outsideLeft = CARD_MARGIN_PX - (center - halfWidth);
        const outsideRight = center + halfWidth - (document.documentElement.clientWidth - CARD_MARGIN_PX);
        const shift = outsideLeft > 0 ? outsideLeft : outsideRight > 0 ? -outsideRight : 0;
        card.style.setProperty('--tooltip-shift', `${shift}px`);
    });
}
