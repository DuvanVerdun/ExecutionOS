import { useEffect, useState } from 'react';
import { Animated, Easing, type EasingFunction } from 'react-native';

/** The two sides of the session screen. */
export type SessionPhase = 'focus' | 'review';

/** How a value goes from one end to the other, in milliseconds. */
export interface Timing {
    delay: number;
    duration: number;
    easing: EasingFunction;
}

/** The curves of the web: one for what travels, one for what pops in, and one for what slows down at the end. */
export const TRAVEL = Easing.bezier(0.45, 0, 0.15, 1);
export const POP = Easing.bezier(0.3, 1.35, 0.4, 1);
export const SETTLE = Easing.bezier(0.2, 0.8, 0.2, 1);

/** How long something takes to go from Focus to Review, or back. */
export const MOVE_MS = 650;

/** How long a part of the side that leaves takes to go. */
const LEAVE_MS = 200;

const LEAVE: Timing = { delay: 0, duration: LEAVE_MS, easing: Easing.in(Easing.ease) };
const LEAVE_UNSEEN: Timing = { delay: LEAVE_MS, duration: 0, easing: Easing.linear };

/**
 * Return a value that is 1 while something shows and 0 while it does not, and that moves between both.
 * The native driver cannot animate the lines of a drawing, so those pass `isDrawing`. Both timings must keep their identity between renders.
 */
export function useShownValue(isShown: boolean, entering: Timing, leaving: Timing = LEAVE, isDrawing = false): Animated.Value {
    const [value] = useState(() => new Animated.Value(isShown ? 1 : 0));

    useEffect(() => {
        const movement = Animated.timing(value, { toValue: isShown ? 1 : 0, ...(isShown ? entering : leaving), useNativeDriver: !isDrawing });
        movement.start();
        return () => { movement.stop(); };
    }, [value, isShown, entering, leaving, isDrawing]);

    return value;
}

/** Return how much of a line is drawn and its opacity. The line draws itself when it comes, and fades when it leaves. */
export function useDrawnLine(isShown: boolean, entering: Timing): { drawn: Animated.Value; opacity: Animated.AnimatedInterpolation<number> } {
    const drawn = useShownValue(isShown, entering, LEAVE_UNSEEN, true);
    const shown = useShownValue(isShown, entering, LEAVE, true);
    return { drawn, opacity: shown.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 1, 1] }) };
}

/** Return the largest size, up to the given one, where a time stays on one line. A character is about 0.56 of the size wide. */
export function fittingFontSize(text: string, largestSize: number, width: number): number {
    return Math.min(largestSize, width / (text.length * 0.56));
}
