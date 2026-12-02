const SIZE = 32;
const CENTER = SIZE / 2;

/** The ring has the proportions of the app icon on a phone, where it almost fills the circle the icon is cut to. */
const THICKNESS = 5.5;
const RADIUS = 11.5;

/** The two bars of the pause icon, in the hole of the ring. */
const BAR_WIDTH = 3;
const BAR_GAP = 3;
const BAR_HEIGHT = 9;

/**
 * The colors of `--color-reward`, `--color-white` and `--color-page`, which an icon cannot read from the stylesheet,
 * and a gray lighter than `--color-border`, which disappears at the size of a tab icon.
 */
const TEAL = '#10c9bc';
const WHITE = '#ffffff';
const DARK = '#0b0b0b';
const GRAY = '#666666';

/** The dark circle under the ring, like the background of the app icon, so the icon looks the same on any bar of a browser. */
const DISC = `<circle cx="${CENTER}" cy="${CENTER}" r="${CENTER}" fill="${DARK}"/>`;

/** A circle with no fill, the shape of every part of the ring. */
function circle(attributes: string): string {
    return `<circle cx="${CENTER}" cy="${CENTER}" r="${RADIUS}" fill="none" stroke-width="${THICKNESS}" ${attributes}/>`;
}

/** The pause icon, drawn like the one in the ring of a member who is paused in a room. */
function pauseBars(): string {
    const firstBarX = CENTER - (2 * BAR_WIDTH + BAR_GAP) / 2;
    return [firstBarX, firstBarX + BAR_WIDTH + BAR_GAP].map(
        /** Draw one bar. */ (x) => `<rect x="${x}" y="${CENTER - BAR_HEIGHT / 2}" width="${BAR_WIDTH}" height="${BAR_HEIGHT}" rx="1" fill="${WHITE}"/>`
    ).join('');
}

/**
 * Return the address of an icon with a progress ring on the dark circle, drawn like the ring of Focus: before the
 * target, white goes round over gray. From the target on, white goes round over teal, so the target itself shows a
 * whole teal ring. A paused session has the pause icon inside the ring.
 */
export function ringFaviconUrl(percentage: number, isPaused: boolean): string {
    const isPastTarget = percentage >= 100;
    const whitePercentage = Math.min(100, Math.max(0, isPastTarget ? percentage - 100 : percentage));
    const track = circle(`stroke="${isPastTarget ? TEAL : GRAY}"`);
    const arc = circle(`stroke="${WHITE}" pathLength="100" stroke-dasharray="${whitePercentage} 100" transform="rotate(-90 ${CENTER} ${CENTER})"`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">${DISC}${track}${arc}${isPaused ? pauseBars() : ''}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
