import { formatTargetTime, parseHHMMToSeconds } from '../lib/durations';
import type { SessionCategory } from '../types/session';
import type { PlanDraft } from './state';

/** When the real Focus takes over from the parts that moved, in milliseconds. */
const END_MS = 1100;

const MOVE_EASING = 'cubic-bezier(.45, 0, .15, 1)';
const SOFT_EASING = 'cubic-bezier(.45, .05, .2, 1.07)';
const SPRING_EASING = 'cubic-bezier(.3, 1.35, .4, 1)';
const PULSE_EASING = 'cubic-bezier(.2, .8, .2, 1)';

/** The red rings that leave the timer when a session starts, by how thick they are. Shallow work has one, and deep work three. */
const PULSES: Record<SessionCategory, readonly number[]> = { shallow: [4], deep: [4, 3, 2] };

/** The focus time in use on Plan: the button of a preset, or the field of any other time. */
const CHOSEN_TIME = '.plan-time[aria-pressed="true"], .plan-time.is-used';

type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

/** A piece of a text, and where it is in the window. */
interface TextPiece {
    text: string;
    box: Box;
}

/** A mission by its words, and by its letters for when a word is broken in two lines. */
interface MissionPieces {
    words: TextPiece[];
    letters: TextPiece[];
    hasBrokenWord: boolean;
}

/** The look of a text. */
interface TextLook {
    color: string;
    fontSize: string;
    fontWeight: string;
}

/** The look of a box. */
interface BoxLook {
    backgroundColor: string;
    borderColor: string;
}

/** How Plan looked when the session started. */
interface PlanSnapshot {
    category: SessionCategory;
    /** A copy of the screen, which leaves while the parts below move. */
    copy: HTMLElement;
    window: Box;
    card: Box & { radius: string };
    cardLook: BoxLook;
    mission: MissionPieces;
    missionLook: TextLook;
    time: TextPiece;
    timeLook: TextLook;
    button: Box & { radius: string };
    buttonLook: BoxLook;
    buttonLabel: string;
    buttonLabelLook: TextLook;
}

/** The layer over the page where the parts move. */
interface Stage {
    /** Move an element. It keeps its first look until it moves, and its last one until the end. */
    move: (element: Element, frames: Keyframe[], delay: number, duration: number, easing?: string) => void;
    /** Add a part that only lives while the screen changes. */
    addPart: (box: Box, styles?: Partial<CSSStyleDeclaration>, text?: string) => HTMLElement;
    /** Add an element that leaves with the parts. */
    add: (element: HTMLElement) => void;
    /** Add a ring that grows out of the timer. It can go on after the parts left. */
    addPulse: (box: Box, thickness: number, delay: number) => void;
}

/** The Plan that Focus comes from. It is empty when Focus opens in another way, such as after a reload. */
let snapshot: PlanSnapshot | null = null;

/** Return the element inside another one that has this selector. */
function find(root: Element, selector: string): HTMLElement {
    const element = root.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`The start of a session needs ${selector}.`);
    return element;
}

function readTextLook(element: Element): TextLook {
    const { color, fontSize, fontWeight } = getComputedStyle(element);
    return { color, fontSize, fontWeight };
}

function readBoxLook(element: Element): BoxLook {
    const { backgroundColor, borderTopColor } = getComputedStyle(element);
    return { backgroundColor, borderColor: borderTopColor };
}

/** Return the place of an element in the window, and how round it is. */
function readRoundBox(element: Element): Box & { radius: string } {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left, top, width, height, radius: getComputedStyle(element).borderTopLeftRadius };
}

/** Return the styles that put an element in a place. */
function placeAt({ left, top, width, height }: Box): Record<keyof Box, string> {
    return { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` };
}

/** Return the range of a part of a text. */
function rangeOf(node: Node, start: number, end: number): Range {
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    return range;
}

/** Measure the words and the letters of an element that holds only a text. */
function measureMission(element: Element): MissionPieces {
    const node = element.firstChild;
    if (!node) return { words: [], letters: [], hasBrokenWord: false };
    /** Return the parts of the text that match a pattern, with their ranges. */
    const split = (pattern: RegExp) => Array.from(element.textContent.matchAll(pattern), ({ 0: text, index }) => ({ text, range: rangeOf(node, index, index + text.length) }));
    /** Measure a part of the text. */
    const measure = ({ text, range }: { text: string; range: Range }): TextPiece => ({ text, box: range.getBoundingClientRect() });
    const words = split(/\S+/gu);
    return {
        words: words.map(measure),
        letters: split(/\S/gu).map(measure),
        hasBrokenWord: words.some(({ range }) => range.getClientRects().length > 1)
    };
}

/** Measure the mission in its field. The text of a field cannot be measured, so an element with the same look takes its place for a moment. */
function measureField(field: HTMLElement, mission: string): MissionPieces {
    const stand = document.createElement('div');
    stand.className = field.className;
    stand.textContent = mission;
    Object.assign(stand.style, { position: 'absolute', inset: '0', overflowWrap: 'break-word' });
    field.after(stand);
    stand.scrollTo(field.scrollLeft, field.scrollTop);
    const pieces = measureMission(stand);
    stand.remove();
    return pieces;
}

/** Copy the screen, without the ids that the page can only have once. */
function copyScreen(plan: HTMLElement): HTMLElement {
    const copy = document.createElement('div');
    copy.className = 'start-transition-plan';
    copy.append(plan.cloneNode(true));
    for (const element of copy.querySelectorAll('[id]')) element.removeAttribute('id');
    return copy;
}

/** Remember how Plan looks, right before a session starts, so Focus can come out of it. With reduced motion nothing moves, so nothing is remembered. */
export function rememberPlan(plan: HTMLElement, { mission, targetTime, category }: PlanDraft): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = find(plan, '.plan-card');
    const field = find(plan, '.plan-mission-text');
    const time = find(plan, CHOSEN_TIME);
    const button = find(plan, '.plan-start');
    snapshot = {
        category,
        copy: copyScreen(plan),
        window: { left: 0, top: 0, width: document.body.clientWidth, height: window.innerHeight },
        card: readRoundBox(card),
        cardLook: readBoxLook(card),
        mission: measureField(field, mission),
        missionLook: readTextLook(field),
        time: { text: formatTargetTime(parseHHMMToSeconds(targetTime)), box: time.getBoundingClientRect() },
        timeLook: readTextLook(time),
        button: readRoundBox(button),
        buttonLook: readBoxLook(button),
        buttonLabel: button.textContent,
        buttonLabelLook: readTextLook(button)
    };
}

/** Move a text to where a part of it stands, from another place and another size. Both have the same center at the start. */
function moveText(stage: Stage, part: HTMLElement, from: Box, to: Box, scale: number, delay: number, looks: Keyframe[] = [{}, {}]): void {
    const x = from.left + from.width / 2 - to.left - to.width * scale / 2;
    const y = from.top + from.height / 2 - to.top - to.height * scale / 2;
    const last = looks.length - 1;
    stage.move(part, looks.map(/** Add the first place to the first look, and the last place to the last one. */ (look, index) => {
        if (index === 0) return { ...look, transform: `translate(${x}px, ${y}px) scale(${scale})` };
        return index === last ? { ...look, transform: 'none' } : look;
    }), delay, 620);
}

/** Let the card go to the place and the shape of the ring. */
function turnCardIntoRing(stage: Stage, plan: PlanSnapshot, ring: Box): void {
    const shape = stage.addPart(plan.card);
    stage.move(shape, [
        { ...placeAt(plan.card), borderWidth: '1px', borderRadius: plan.card.radius, ...plan.cardLook },
        {
            ...placeAt(ring), borderWidth: `${ring.width * .05}px`, borderRadius: `${ring.width / 2}px`,
            borderColor: getComputedStyle(shape).borderTopColor, backgroundColor: getComputedStyle(document.body).backgroundColor
        }
    ], 80, 720, SOFT_EASING);
}

/** Let what only Plan has leave: the header, the navigation, the heading, and the buttons that were not chosen. */
function leavePlan(stage: Stage, plan: PlanSnapshot): void {
    const copy = plan.copy.cloneNode(true) as HTMLElement;
    Object.assign(copy.style, placeAt(plan.window));
    const chosen = find(copy, CHOSEN_TIME);
    chosen.style.color = 'transparent';
    stage.add(copy);
    stage.move(chosen, [{ opacity: 1 }, { opacity: 0 }], 180, 200, 'linear');
    const others = [...copy.querySelectorAll('.plan-time, .plan-category')].filter((element) => element !== chosen);
    others.forEach((element, index) => {
        stage.move(element, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], index * 25, 240, 'ease-in');
    });
    stage.move(find(copy, '.plan-heading'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-72px)' }], 0, 240, 'ease-in');

    const navigation = find(copy, '.header-nav');
    if (copy.querySelector('.has-keyboard')) {
        navigation.remove();
    } else if (getComputedStyle(navigation).position === 'fixed') {
        copy.append(navigation);
        stage.move(navigation, [{ transform: 'none' }, { transform: 'translateY(90px)' }], 20, 340, 'ease-in');
    }
    stage.move(find(copy, '.plan-header'), [{ transform: 'none' }, { transform: 'translateY(-110px)' }], 20, 380, 'ease-in');
}

/** Let each word of the mission fly to its place. When they move along their line, the last word leaves first, so they never cross. */
function flyMission(stage: Stage, plan: PlanSnapshot, mission: HTMLElement): void {
    const target = measureMission(mission);
    const unit = plan.mission.hasBrokenWord || target.hasBrokenWord ? 'letters' : 'words';
    const from = plan.mission[unit];
    const to = target[unit];
    const look = readTextLook(mission);
    const scale = parseFloat(plan.missionLook.fontSize) / parseFloat(look.fontSize);
    const [firstStart, firstEnd] = [from[0]?.box, to[0]?.box];
    const isAlongLine = firstStart && firstEnd && Math.abs(firstEnd.left - firstStart.left) > Math.abs(firstEnd.top - firstStart.top);
    const step = Math.min(22, 200 / to.length);
    to.forEach(/** Move one word. */ ({ text, box }, index) => {
        const start = from[index];
        if (!start) return;
        const part = stage.addPart(box, { ...look, lineHeight: `${box.height}px` }, text);
        moveText(stage, part, start.box, box, scale, (isAlongLine ? to.length - 1 - index : index) * step);
    });
}

/** Let the chosen time fly into the target of Focus, where the text around it comes in. */
function flyTime(stage: Stage, plan: PlanSnapshot, target: HTMLElement): void {
    const { text: time } = plan.time;
    const node = target.firstChild;
    if (!node) return;
    const look = readTextLook(target);
    const start = target.textContent.indexOf(time);
    const box = rangeOf(node, start, start + time.length).getBoundingClientRect();
    const part = stage.addPart(box, { ...look, lineHeight: `${box.height}px` }, time);
    const { color, fontWeight } = plan.timeLook;
    moveText(stage, part, plan.time.box, box, parseFloat(plan.timeLook.fontSize) / parseFloat(look.fontSize), 200, [
        { color, fontWeight }, { color: look.color, offset: .35 }, { color: look.color, fontWeight: look.fontWeight }
    ]);

    const prefix = rangeOf(node, 0, start).getBoundingClientRect();
    const prefixPart = stage.addPart(prefix, { ...look, lineHeight: `${prefix.height}px` }, target.textContent.slice(0, start));
    stage.move(prefixPart, [{ opacity: 0 }, { opacity: 1 }], 700, 250, 'linear');
}

/** Let the running time pop up inside the ring. */
function popClock(stage: Stage, clock: HTMLElement): void {
    const box = clock.getBoundingClientRect();
    const part = stage.addPart(box, { ...readTextLook(clock), lineHeight: `${box.height}px`, fontVariantNumeric: 'tabular-nums', transformOrigin: 'center' }, clock.textContent);
    stage.move(part, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], 550, 500, SPRING_EASING);
}

/** Split the red button into the two buttons of Focus. Their icons come in when the red is gone. */
function splitButton(stage: Stage, plan: PlanSnapshot, buttons: HTMLElement[]): void {
    const { button, buttonLook } = plan;
    const red = { backgroundColor: buttonLook.backgroundColor, borderColor: buttonLook.backgroundColor };
    const width = button.width / buttons.length;
    buttons.forEach(/** Move one half. */ (target, index) => {
        const box = readRoundBox(target);
        const round = `${box.width / 2}px`;
        const half = stage.addPart(box, { display: 'grid', placeItems: 'center', color: getComputedStyle(target).color });
        const corners = index === 0 ? `${button.radius} 0 0 ${button.radius}` : `0 ${button.radius} ${button.radius} 0`;
        stage.move(half, [
            { ...placeAt({ ...button, left: button.left + width * index, width: width + .5 }), ...red, borderWidth: '1px', borderRadius: corners },
            { ...red, offset: .55 },
            { ...placeAt(box), ...readBoxLook(target), borderWidth: '1px', borderRadius: `${round} ${round} ${round} ${round}` }
        ], 100 + index * 20, 680, SOFT_EASING);
        const icon = find(target, 'svg');
        const iconCopy = half.appendChild(icon.cloneNode(true)) as SVGElement;
        Object.assign(iconCopy.style, { width: getComputedStyle(icon).width, height: getComputedStyle(icon).height });
        stage.move(iconCopy, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], 500 + index * 70, 360, SPRING_EASING);
    });
    const label = stage.addPart(button, { ...plan.buttonLabelLook, display: 'grid', placeItems: 'center', lineHeight: '1.1', textAlign: 'center', whiteSpace: 'normal', transformOrigin: 'center' }, plan.buttonLabel);
    stage.move(label, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.7)' }], 0, 160, 'linear');
}

/** Open the layer where the parts move. Return it with the function that ends it at once. */
function openStage(onEnd: () => void): { stage: Stage; play: () => void; end: () => void } {
    const layer = document.createElement('div');
    layer.className = 'start-transition';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    const parts: HTMLElement[] = [];
    const movements: Animation[] = [];
    const pulses: Animation[] = [];

    /** Take the parts out, so the real Focus shows. */
    function takePartsOut(): void {
        movements.forEach((animation) => { animation.cancel(); });
        parts.forEach((part) => { part.remove(); });
    }

    const stage: Stage = {
        move(element, frames, delay, duration, easing = MOVE_EASING) {
            movements.push(element.animate(frames, { delay, duration, easing, fill: 'both' }));
        },
        add(element) {
            parts.push(element);
            layer.append(element);
        },
        addPart(box, styles = {}, text = '') {
            const part = document.createElement('div');
            part.className = 'start-transition-part';
            part.textContent = text;
            Object.assign(part.style, placeAt(box), styles);
            stage.add(part);
            return part;
        },
        addPulse(box, thickness, delay) {
            const pulse = document.createElement('div');
            pulse.className = 'start-transition-pulse';
            Object.assign(pulse.style, placeAt(box), { borderWidth: `${thickness}px` });
            layer.append(pulse);
            pulses.push(pulse.animate(
                [{ opacity: 0, transform: 'scale(1)' }, { opacity: .8, transform: 'scale(1.02)', offset: .08 }, { opacity: 0, transform: 'scale(1.38)' }],
                { delay, duration: 1100, easing: PULSE_EASING }
            ));
        }
    };

    /** End everything at once. */
    function end(): void {
        takePartsOut();
        pulses.forEach((animation) => { animation.cancel(); });
        layer.remove();
    }

    /** Wait for the parts to arrive, and then for the pulses. */
    function play(): void {
        const settled = Promise.allSettled(movements.map((animation) => animation.finished));
        void settled.then(takePartsOut).then(onEnd);
        void settled.then(() => Promise.allSettled(pulses.map((animation) => animation.finished))).then(() => { layer.remove(); });
    }

    return { stage, play, end };
}

/**
 * Turn Plan into Focus, when the session was started from Plan. The card becomes the ring, the mission and the time fly to their places,
 * and the button splits in two. Focus waits hidden, and takes over when they arrive. Return the function that ends the movement at once.
 */
export function playStart(session: HTMLElement): () => void {
    const plan = snapshot;
    if (!plan) return () => undefined;
    const focus = find(session, '.focus-layer');
    const ring = find(focus, '[data-shared="ring"]');
    const mission = find(focus, '[data-shared="mission"]');
    const target = find(focus, '[data-shared="target"]');
    const clock = find(focus, '[data-shared="time"]');
    const buttons = [...focus.querySelectorAll('button')];
    const ringBox = ring.getBoundingClientRect();
    const { stage, play, end } = openStage(() => { if (snapshot === plan) snapshot = null; });

    turnCardIntoRing(stage, plan, ringBox);
    leavePlan(stage, plan);
    splitButton(stage, plan, buttons);
    flyMission(stage, plan, mission);
    flyTime(stage, plan, target);
    popClock(stage, clock);
    for (const element of [ring, mission, target, clock, ...buttons]) stage.move(element, [{ opacity: 0 }, { opacity: 0 }], 0, END_MS);
    PULSES[plan.category].forEach((thickness, index) => { stage.addPulse(ringBox, thickness, 660 + index * 170); });
    play();
    return end;
}
