import type { PlanDraft } from './state';
import type { Box } from './places';

/** What moves from Plan to Focus, or leaves Plan, when a session starts. Each time of the picker is a part: the presets by their HH:MM, and the typed one. */
export type PlanPart = 'heading' | 'card' | 'mission' | 'category' | 'start' | 'own-time' | `${number}:${number}`;

/** How Plan looked when a session started. */
export interface PlanSnapshot {
    draft: PlanDraft;
    boxes: Map<PlanPart, Box>;
    headingSize: number;
    isKeyboardOpen: boolean;
}

/** A line of a text, as the phone laid it out. */
export interface TextLine {
    text: string;
    x: number;
    y: number;
    height: number;
}

/** A word, and where its center is inside its text. */
export interface PlacedWord {
    text: string;
    x: number;
    y: number;
}

let snapshot: PlanSnapshot | null = null;

/** Remember how Plan looks, right before a session starts, so Focus can come out of it. */
export function rememberPlan(plan: PlanSnapshot): void {
    snapshot = plan;
}

/** Return the Plan that the last session started from. */
export function getRememberedPlan(): PlanSnapshot | null {
    return snapshot;
}

/** Return the words of a text. */
export function splitWords(text: string): string[] {
    return text.split(/\s+/).filter(Boolean);
}

/** Place the words of a text from its lines, the width of each word and the width of a space. Return null when a word is broken in two lines. */
export function placeWords(text: string, lines: readonly TextLine[], widths: ReadonlyMap<string, number>, space: number): PlacedWord[] | null {
    const words = lines.flatMap(/** Place the words of a line, one after the other. */ (line) => {
        let left = line.x;
        return splitWords(line.text).map((word) => {
            const width = widths.get(word) ?? 0;
            const placed = { text: word, x: left + width / 2, y: line.y + line.height / 2 };
            left += width + space;
            return placed;
        });
    });
    return words.map((word) => word.text).join(' ') === splitWords(text).join(' ') ? words : null;
}
