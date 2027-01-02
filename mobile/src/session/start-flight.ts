import type { FocusSizes } from './focus-sizes';
import type { Box } from './places';
import { TIME_PRESETS } from './plan';
import { placeWords, type PlanPart, type PlanSnapshot, type TextLine } from './start';
import { FOCUS_MISSION_SIZE, PLAN_MISSION_SIZE } from './styles';

/** What of Focus comes from Plan. */
export type FocusPart = 'ring' | 'mission' | 'target' | 'time' | 'pause' | 'stop';

/** A text that flies from Plan to Focus. The places are those of its center. */
export interface FlyingText {
    text: string;
    from: { x: number; y: number };
    to: { x: number; y: number };
}

/** Where everything goes. */
export interface Flight {
    mission: FlyingText[];
    time: FlyingText;
    targetLabel: { text: string; x: number; y: number };
    focus: Map<FocusPart, Box>;
}

/** What the phone measured of the texts: the width of each word and of the time, and the lines of the mission on both sides. */
export interface TextMeasures {
    widths: Map<string, number>;
    timeWidth: number | null;
    planLines: readonly TextLine[] | null;
    focusLines: readonly TextLine[] | null;
}

/** Return the center of a box. */
export function centerOf({ left, top, width, height }: Box): { x: number; y: number } {
    return { x: left + width / 2, y: top + height / 2 };
}

/** Return the part of the time that the session started with. */
export function chosenTime({ draft }: PlanSnapshot): PlanPart {
    return TIME_PRESETS.find((preset) => !draft.isOwnTime && preset === draft.targetTime) ?? 'own-time';
}

/** Return where the texts go, or null when something could not be measured. */
export function planFlight(plan: PlanSnapshot, focus: Map<FocusPart, Box>, sizes: FocusSizes, texts: TextMeasures, targetText: string, timeText: string): Flight | null {
    const { mission } = plan.draft;
    const field = plan.boxes.get('mission');
    const chosen = plan.boxes.get(chosenTime(plan));
    const missionOnFocus = focus.get('mission');
    const target = focus.get('target');
    const ring = focus.get('ring');
    if (!field || !chosen || !missionOnFocus || !target || !ring || !texts.planLines || !texts.focusLines) return null;

    const space = (texts.widths.get('x x') ?? 0) - (texts.widths.get('xx') ?? 0);
    const scale = FOCUS_MISSION_SIZE / PLAN_MISSION_SIZE;
    const focusWidths = new Map(Array.from(texts.widths, ([text, width]) => [text, width * scale]));
    const starts = placeWords(mission, texts.planLines, texts.widths, space);
    const ends = placeWords(mission, texts.focusLines, focusWidths, space * scale);
    const focusLeft = centerOf(ring).x - sizes.inside / 2;
    const words = starts && ends?.map(/** Join the two places of a word. */ (end, index) => ({
        text: end.text,
        from: { x: field.left + (starts[index]?.x ?? 0), y: field.top + (starts[index]?.y ?? 0) },
        to: { x: focusLeft + end.x, y: missionOnFocus.top + end.y }
    }));

    const timeWidth = texts.timeWidth ?? 0;
    const labelText = targetText.replace(timeText, '');
    const { y } = centerOf(target);
    return {
        mission: words ?? [{ text: mission, from: centerOf(field), to: centerOf(missionOnFocus) }],
        time: { text: timeText, from: centerOf(chosen), to: { x: target.left + target.width - timeWidth / 2, y } },
        targetLabel: { text: labelText, x: target.left + (target.width - timeWidth) / 2, y },
        focus
    };
}
