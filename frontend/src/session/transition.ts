/** The two sides of the session screen. */
export type SessionPhase = 'focus' | 'review';

/** What Focus and Review both have. Each layer marks its own with `data-shared`. */
const SHARED_PARTS = ['ring', 'mission', 'target', 'time'] as const;
type SharedPart = typeof SHARED_PARTS[number];

const MOVE_EASING = 'cubic-bezier(.45, 0, .15, 1)';

/** When each part starts to move, in milliseconds. The part that is ahead on the way leaves first, so the texts never cross. */
const DELAYS: Record<'rising' | 'falling', Record<SharedPart, number>> = {
    rising: { ring: 80, mission: 60, target: 140, time: 140 },
    falling: { ring: 80, mission: 200, target: 120, time: 20 }
};

const MOVE_MS = 650;
const SWAP_MS = 220;
const ARC_MS = 900;
const ARC_DELAY_MS = 500;

/** Return the transform that puts an element in the place and the size of another one. */
function placeOver(element: Element, other: Element): string {
    const box = element.getBoundingClientRect();
    const otherBox = other.getBoundingClientRect();
    const x = otherBox.left + otherBox.width / 2 - box.left - box.width / 2;
    const y = otherBox.top + otherBox.height / 2 - box.top - box.height / 2;
    const scale = element instanceof SVGElement
        ? otherBox.width / box.width
        : parseFloat(getComputedStyle(other).fontSize) / parseFloat(getComputedStyle(element).fontSize);
    return `translate(${x}px, ${y}px) scale(${scale})`;
}

/** Move the thickness and the red arc of a ring from how they were in the other layer. */
function animateRing(ring: Element, previousRing: Element, phase: SessionPhase): Animation[] {
    const animations: Animation[] = [];
    const previousCircle = previousRing.querySelector('circle');
    if (previousCircle) {
        const { r, strokeWidth } = getComputedStyle(previousCircle);
        for (const circle of ring.querySelectorAll('.session-ring-track, .session-ring-reached, .session-ring-arc, .session-ring-partial')) {
            animations.push(circle.animate([{ r, strokeWidth }, {}], { duration: MOVE_MS, delay: DELAYS.rising.ring, easing: MOVE_EASING, fill: 'backwards' }));
        }
    }
    const redArc = ring.querySelector('.session-ring-partial');
    if (redArc) {
        animations.push(phase === 'review'
            ? redArc.animate([{ strokeDasharray: '0 200' }, {}], { duration: ARC_MS, delay: ARC_DELAY_MS, easing: MOVE_EASING, fill: 'backwards' })
            : redArc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SWAP_MS * 1.5 }));
    }
    return animations;
}

/**
 * Carry what Focus and Review share from its place in the layer that leaves to its place in the layer that comes.
 * Both layers are already in the page, so their places are measured. What belongs to one layer moves with the stylesheet.
 * Return the function that ends the movement at once. With reduced motion, nothing moves.
 */
export function playTransition(stage: HTMLElement, phase: SessionPhase): () => void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;
    const coming = stage.querySelector(`.${phase}-layer`);
    const leaving = stage.querySelector(`.${phase === 'review' ? 'focus' : 'review'}-layer`);
    const places = SHARED_PARTS.flatMap(/** Measure a part in both layers, before anything moves. */ (part) => {
        const element = coming?.querySelector(`[data-shared="${part}"]`);
        const previous = leaving?.querySelector(`[data-shared="${part}"]`);
        return element && previous ? [{ part, element, previous, start: placeOver(element, previous), end: placeOver(previous, element) }] : [];
    });
    const mission = places.find(({ part }) => part === 'mission');
    const isFalling = mission !== undefined && mission.element.getBoundingClientRect().top > mission.previous.getBoundingClientRect().top;
    const delays = DELAYS[isFalling ? 'falling' : 'rising'];

    const animations = places.flatMap(/** Move a part, and let the text it had before fade on the way. */ ({ part, element, previous, start, end }) => {
        const timing: KeyframeAnimationOptions = { duration: MOVE_MS, delay: delays[part], easing: MOVE_EASING, fill: 'backwards' };
        const move = element.animate([{ transform: start }, { transform: 'none' }], timing);
        if (part === 'ring') return [move, ...animateRing(element, previous, phase)];
        const swap: KeyframeAnimationOptions = { duration: SWAP_MS, delay: delays[part] + SWAP_MS / 2, fill: 'both' };
        return [
            move,
            previous.animate([{ transform: 'none' }, { transform: end }], timing),
            element.animate([{ opacity: 0 }, { opacity: 1 }], swap),
            previous.animate([{ opacity: 1 }, { opacity: 0 }], swap)
        ];
    });
    return () => { animations.forEach((animation) => { animation.cancel(); }); };
}
