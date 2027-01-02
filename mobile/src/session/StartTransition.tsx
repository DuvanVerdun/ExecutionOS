import { BlurTargetView } from 'expo-blur';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type HostInstance, type TextLayoutEvent } from 'react-native';
import { BlurTargetContext } from '@/components/BlurBackground';
import { PauseIcon, StopIcon } from '@/components/icons';
import { AppHeader } from '@/header/AppHeader';
import { NavigationBar } from '@/header/NavigationBar';
import { useT } from '@/i18n/i18n';
import { formatTargetTime, parseHHMMToSeconds } from '@/lib/durations';
import { colors } from '@/theme';
import type { SessionCategory } from '@/types/session';
import { CategoryPicker } from './CategoryPicker';
import type { FocusSizes } from './focus-sizes';
import { POP, SETTLE, TRAVEL, type Timing } from './motion';
import type { Box, Places } from './places';
import { TIME_PRESETS } from './plan';
import { splitWords, type PlanSnapshot } from './start';
import { centerOf, chosenTime, planFlight, type Flight, type FlyingText, type FocusPart, type TextMeasures } from './start-flight';
import { FOCUS_MISSION_SIZE, focusStyles, PLAN_MISSION_SIZE, planStyles } from './styles';
import { TimeChip } from './TimeChip';

/** When the real Focus takes over from the parts that moved, and when the last pulse is gone, in milliseconds. */
const ARRIVE_MS = 1100;
const END_MS = 2100;

/** How long the phone has to measure the texts. After that, Focus shows without the movement. */
const MEASURE_LIMIT_MS = 500;

/** The curve of what changes its shape. It goes a little too far, and comes back. */
const SOFT = Easing.bezier(0.45, 0.05, 0.2, 1.07);
const LEAVE_EASING = Easing.in(Easing.ease);

const TURN_INTO_RING: Timing = { delay: 80, duration: 720, easing: SOFT };
const LEAVE_HEADING: Timing = { delay: 0, duration: 240, easing: LEAVE_EASING };
const LEAVE_HEADER: Timing = { delay: 20, duration: 380, easing: LEAVE_EASING };
const LEAVE_NAVIGATION: Timing = { delay: 20, duration: 340, easing: LEAVE_EASING };
const LEAVE_CHOSEN_TIME: Timing = { delay: 180, duration: 200, easing: Easing.linear };
const LEAVE_START_LABEL: Timing = { delay: 0, duration: 160, easing: Easing.linear };
const FLY_TIME: Timing = { delay: 200, duration: 620, easing: TRAVEL };
const SHOW_TARGET_LABEL: Timing = { delay: 700, duration: 250, easing: Easing.linear };
const SHOW_CLOCK: Timing = { delay: 550, duration: 500, easing: POP };

/** How many points of a curve the phone gets. Between them it goes in a straight line. */
const CURVE_STEPS = 20;

/** The red rings that leave the timer when a session starts, by how thick they are. Shallow work has one, and deep work three. */
const PULSES: Record<SessionCategory, readonly number[]> = { shallow: [4], deep: [4, 3, 2] };

/** The ring is this thick, as a share of its width. */
const RING_THICKNESS = 0.05;

/** Return how far a movement is at a time, from 0 to 1. */
function progressAt({ delay, duration, easing }: Timing, time: number): number {
    return easing(Math.min(1, Math.max(0, (time - delay) / duration)));
}

/** Return a value that goes from one number to another during its part of the clock. The native driver has no curves, so it gets the points of this one. */
function along(clock: Animated.Value, timing: Timing, from: number, to: number): Animated.AnimatedInterpolation<number> {
    const inputRange = Array.from({ length: CURVE_STEPS + 1 }, (_, step) => timing.delay + timing.duration * step / CURVE_STEPS);
    return clock.interpolate({ inputRange, outputRange: inputRange.map((time) => from + (to - from) * progressAt(timing, time)), extrapolate: 'clamp' });
}

/** Return a color that changes during its part of the clock. */
function alongColor(clock: Animated.Value, start: number, end: number, from: string, to: string): Animated.AnimatedInterpolation<string> {
    return clock.interpolate({ inputRange: [start, end], outputRange: [from, to], extrapolate: 'clamp' });
}

/** Return the styles that carry a box from one place and shape to another. */
function alongBox(clock: Animated.Value, timing: Timing, from: Box, to: Box) {
    return {
        left: along(clock, timing, from.left, to.left),
        top: along(clock, timing, from.top, to.top),
        width: along(clock, timing, from.width, to.width),
        height: along(clock, timing, from.height, to.height)
    };
}

/** Return the style that centers something on a point without knowing its size: a wide box around the point, with the content in the middle. */
function centeredOn({ x, y }: { x: number; y: number }, width = 400): { left: number; top: number; width: number; height: number } {
    return { left: x - width / 2, top: y - 60, width, height: 120 };
}

interface LeavingProps {
    clock: Animated.Value;
    timing: Timing;
    /** Where it is in the window. Without it, it fills the screen. */
    box?: Box;
    /** How far it goes, and how small it gets. */
    y?: number;
    scale?: number;
    /** True when it also fades. */
    fades?: boolean;
    children: ReactNode;
}

/** Draw something of Plan that leaves. */
function Leaving({ clock, timing, box, y = 0, scale = 1, fades = false, children }: LeavingProps) {
    return (
        <Animated.View
            style={[styles.part, box ?? StyleSheet.absoluteFill, {
                opacity: fades ? along(clock, timing, 1, 0) : 1,
                transform: [{ translateY: along(clock, timing, 0, y) }, { scale: along(clock, timing, 1, scale) }]
            }]}
        >
            {children}
        </Animated.View>
    );
}

/** Draw a text that flies to its place on Focus, where it has the look of Focus. */
function Flying({ clock, timing, flight: { from, to }, startScale, children }: { clock: Animated.Value; timing: Timing; flight: FlyingText; startScale: number; children: ReactNode }) {
    return (
        <Animated.View
            style={[styles.centered, centeredOn(to), {
                transform: [
                    { translateX: along(clock, timing, from.x - to.x, 0) },
                    { translateY: along(clock, timing, from.y - to.y, 0) },
                    { scale: along(clock, timing, startScale, 1) }
                ]
            }]}
        >
            {children}
        </Animated.View>
    );
}

/** Draw the half of the red button that turns into a button of Focus. Its icon comes in when the red is gone. */
function ButtonHalf({ clock, shapeClock, button, target, index }: { clock: Animated.Value; shapeClock: Animated.Value; button: Box; target: Box; index: 0 | 1 }) {
    const timing: Timing = { delay: 100 + index * 20, duration: 680, easing: SOFT };
    const showIcon: Timing = { delay: 500 + index * 70, duration: 360, easing: POP };
    const width = button.width / 2;
    const half = { ...button, left: button.left + width * index, width: width + 0.5 };
    const redUntil = timing.delay + timing.duration * 0.55;
    const arriveAt = timing.delay + timing.duration;
    const outerCorner = along(shapeClock, timing, 12, target.width / 2);
    const innerCorner = along(shapeClock, timing, 0, target.width / 2);
    const Icon = index === 0 ? PauseIcon : StopIcon;

    return (
        <Animated.View
            style={[styles.part, styles.half, alongBox(shapeClock, timing, half, target), {
                backgroundColor: alongColor(shapeClock, redUntil, arriveAt, colors.cta, colors.surface),
                borderColor: alongColor(shapeClock, redUntil, arriveAt, colors.cta, colors.border),
                borderTopLeftRadius: index === 0 ? outerCorner : innerCorner,
                borderBottomLeftRadius: index === 0 ? outerCorner : innerCorner,
                borderTopRightRadius: index === 1 ? outerCorner : innerCorner,
                borderBottomRightRadius: index === 1 ? outerCorner : innerCorner
            }]}
        >
            <Animated.View style={{ opacity: along(clock, { ...showIcon, easing: Easing.linear }, 0, 1), transform: [{ scale: along(clock, showIcon, 0.3, 1) }] }}>
                <Icon color={colors.text} />
            </Animated.View>
        </Animated.View>
    );
}

/** Draw the red rings that grow out of the timer. */
function Pulses({ clock, ring, category }: { clock: Animated.Value; ring: Box; category: SessionCategory }) {
    return PULSES[category].map(/** Draw one ring. Each one leaves a little later. */ (borderWidth, index) => {
        const delay = 660 + index * 170;
        return (
            <Animated.View
                key={borderWidth}
                style={[styles.part, styles.pulse, ring, {
                    borderWidth,
                    opacity: clock.interpolate({ inputRange: [delay, delay + 40, delay + 1100], outputRange: [0, 0.8, 0], extrapolate: 'clamp' }),
                    transform: [{ scale: along(clock, { delay, duration: 1100, easing: SETTLE }, 1, 1.38) }]
                }]}
            />
        );
    });
}

interface HiddenTextsProps {
    mission: string;
    /** The width of the mission on both sides. */
    planWidth: number;
    focusWidth: number;
    /** The target time, in the size of Focus. */
    time: string;
    onMeasured: (measures: TextMeasures) => void;
}

/** Draw the texts where nobody sees them, to know the width of each word and where the lines break. */
function HiddenTexts({ mission, planWidth, focusWidth, time, onMeasured }: HiddenTextsProps) {
    const measures = useRef<TextMeasures>({ widths: new Map(), timeWidth: null, planLines: null, focusLines: null });
    const words = [...new Set([...splitWords(mission), 'x x', 'xx'])];

    /** Tell the result when the last text was measured. */
    function checkMeasures(): void {
        const { widths, timeWidth, planLines, focusLines } = measures.current;
        if (planLines && focusLines && timeWidth !== null && words.every((text) => widths.has(text))) onMeasured(measures.current);
    }

    /** Keep the lines of the mission on one of the sides. */
    function keepLines(side: 'planLines' | 'focusLines', event: TextLayoutEvent): void {
        measures.current[side] = event.nativeEvent.lines;
        checkMeasures();
    }

    return (
        <View style={styles.hidden}>
            <Text style={[planStyles.mission, { width: planWidth }]} textBreakStrategy="simple" onTextLayout={(event) => { keepLines('planLines', event); }}>{mission}</Text>
            <Text numberOfLines={3} style={[focusStyles.mission, { width: focusWidth }]} textBreakStrategy="balanced" onTextLayout={(event) => { keepLines('focusLines', event); }}>{mission}</Text>
            {words.map(/** Measure a word. */ (word) => (
                <Text
                    key={word}
                    numberOfLines={1}
                    style={[planStyles.mission, styles.measured]}
                    onLayout={(event) => {
                        measures.current.widths.set(word, event.nativeEvent.layout.width);
                        checkMeasures();
                    }}
                >
                    {word}
                </Text>
            ))}
            <Text
                numberOfLines={1}
                style={[focusStyles.target, styles.measured]}
                onLayout={(event) => {
                    measures.current.timeWidth = event.nativeEvent.layout.width;
                    checkMeasures();
                }}
            >
                {time}
            </Text>
        </View>
    );
}

interface StartTransitionProps {
    plan: PlanSnapshot;
    /** Where the parts of Focus are. They wait behind this layer. */
    focusPlaces: Places<FocusPart>;
    /** The running time. */
    clockText: string;
    sizes: FocusSizes;
    onEnd: () => void;
}

/**
 * Turn Plan into Focus when a session starts. The card becomes the ring, the mission and the time fly to their places, and the button splits in two.
 * This layer covers Focus with a copy of Plan, and leaves when everything arrived. The sizes, delays and curves are those of `start-transition.ts` of the web.
 */
export function StartTransition({ plan, focusPlaces, clockText, sizes, onEnd }: StartTransitionProps) {
    const t = useT();
    const [clock] = useState(() => new Animated.Value(0));
    const [shapeClock] = useState(() => new Animated.Value(0));
    const [flight, setFlight] = useState<Flight | null>(null);
    const [hasArrived, setHasArrived] = useState(false);
    const blurTargetRef = useRef<HostInstance | null>(null);
    const end = useEffectEvent(onEnd);
    const { draft, boxes } = plan;
    const timeText = formatTargetTime(parseHHMMToSeconds(draft.targetTime));
    const targetText = t('review.target', { time: timeText });
    const chosen = chosenTime(plan);
    const [card, field, button, heading, category] = (['card', 'mission', 'start', 'heading', 'category'] as const).map((part) => boxes.get(part));

    useEffect(() => {
        if (!flight) {
            const limit = setTimeout(end, MEASURE_LIMIT_MS);
            return () => { clearTimeout(limit); };
        }
        const movement = Animated.timing(clock, { toValue: END_MS, duration: END_MS, easing: Easing.linear, useNativeDriver: true });
        const shapeMovement = Animated.timing(shapeClock, { toValue: ARRIVE_MS, duration: ARRIVE_MS, easing: Easing.linear, useNativeDriver: false });
        const arrival = setTimeout(() => { setHasArrived(true); }, ARRIVE_MS);
        shapeMovement.start();
        movement.start(({ finished }) => { if (finished) end(); });
        return () => {
            clearTimeout(arrival);
            movement.stop();
            shapeMovement.stop();
        };
    }, [flight, clock, shapeClock]);

    if (!card || !field || !button) return null;
    const ring = flight?.focus.get('ring');
    const pause = flight?.focus.get('pause');
    const stop = flight?.focus.get('stop');
    const time = flight?.focus.get('time');
    const ringShape = ring ?? card;

    return (
        <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, styles.layer]}>
            {!hasArrived && (
                <BlurTargetContext value={blurTargetRef}>
                    <BlurTargetView ref={blurTargetRef} style={[StyleSheet.absoluteFill, styles.page]} />
                    <Animated.View
                        style={[styles.part, alongBox(shapeClock, TURN_INTO_RING, card, ringShape), {
                            borderWidth: along(shapeClock, TURN_INTO_RING, 1, ringShape.width * RING_THICKNESS),
                            borderRadius: along(shapeClock, TURN_INTO_RING, 24, ringShape.width / 2),
                            backgroundColor: alongColor(shapeClock, TURN_INTO_RING.delay, TURN_INTO_RING.delay + TURN_INTO_RING.duration, colors.surface, colors.page),
                            borderColor: alongColor(shapeClock, TURN_INTO_RING.delay, TURN_INTO_RING.delay + TURN_INTO_RING.duration, plan.isKeyboardOpen ? colors.text : colors.border, colors.border)
                        }]}
                    />
                    {heading && (
                        <Leaving fades box={heading} clock={clock} timing={LEAVE_HEADING} y={-72}>
                            <Text style={[planStyles.heading, { fontSize: plan.headingSize, lineHeight: plan.headingSize * 1.05 }]}>{t('mission.heading')}</Text>
                        </Leaving>
                    )}
                    {[...TIME_PRESETS, 'own-time' as const].map(/** Draw a time. The chosen one stays until its text leaves it. */ (part, index) => {
                        const isChosen = part === chosen;
                        const isOwn = part === 'own-time';
                        const label = isOwn ? t('mission.timeLabel') : formatTargetTime(parseHHMMToSeconds(part));
                        return (
                            <Leaving
                                key={part}
                                fades
                                box={boxes.get(part)}
                                clock={clock}
                                scale={isChosen ? 1 : 0.6}
                                timing={isChosen ? LEAVE_CHOSEN_TIME : { delay: index * 25, duration: 240, easing: LEAVE_EASING }}
                            >
                                <TimeChip isSelected={isChosen} label={isOwn && isChosen ? draft.targetTime : label} />
                            </Leaving>
                        );
                    })}
                    {category && (
                        <Leaving fades box={category} clock={clock} scale={0.6} timing={{ delay: 125, duration: 240, easing: LEAVE_EASING }}>
                            <CategoryPicker category={draft.category} />
                        </Leaving>
                    )}
                    <Leaving clock={clock} timing={LEAVE_HEADER} y={-140}><AppHeader /></Leaving>
                    {!plan.isKeyboardOpen && <Leaving clock={clock} timing={LEAVE_NAVIGATION} y={130}><NavigationBar current="plan" /></Leaving>}

                    <ButtonHalf button={button} clock={clock} index={0} shapeClock={shapeClock} target={pause ?? button} />
                    <ButtonHalf button={button} clock={clock} index={1} shapeClock={shapeClock} target={stop ?? button} />
                    <Leaving fades box={button} clock={clock} scale={0.7} timing={LEAVE_START_LABEL}>
                        <View style={styles.startLabel}>
                            <Text adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={planStyles.startLabel}>{t('mission.start')}</Text>
                        </View>
                    </Leaving>

                    {flight === null && <Text numberOfLines={2} style={[styles.part, planStyles.mission, field]} textBreakStrategy="simple">{draft.mission}</Text>}
                    {flight?.mission.map((word, index) => (
                        <Flying
                            key={index}
                            clock={clock}
                            flight={word}
                            startScale={PLAN_MISSION_SIZE / FOCUS_MISSION_SIZE}
                            timing={{ delay: index * 22, duration: 620, easing: TRAVEL }}
                        >
                            <Text style={[focusStyles.mission, flight.mission.length === 1 && { maxWidth: sizes.inside }]}>{word.text}</Text>
                        </Flying>
                    ))}
                    {flight && (
                        <>
                            <Flying clock={clock} flight={flight.time} startScale={1} timing={FLY_TIME}>
                                <Animated.Text style={[focusStyles.target, { opacity: along(clock, LEAVE_CHOSEN_TIME, 0, 1) }]}>{flight.time.text}</Animated.Text>
                            </Flying>
                            <Animated.View style={[styles.centered, centeredOn(flight.targetLabel), { opacity: along(clock, SHOW_TARGET_LABEL, 0, 1) }]}>
                                <Text style={focusStyles.target}>{flight.targetLabel.text}</Text>
                            </Animated.View>
                        </>
                    )}
                    {time && (
                        <Animated.View
                            style={[styles.centered, centeredOn(centerOf(time)), {
                                opacity: along(clock, { ...SHOW_CLOCK, duration: 200, easing: Easing.linear }, 0, 1),
                                transform: [{ scale: along(clock, SHOW_CLOCK, 0.4, 1) }]
                            }]}
                        >
                            <Text style={[focusStyles.time, { fontSize: sizes.time }]}>{clockText}</Text>
                        </Animated.View>
                    )}
                </BlurTargetContext>
            )}
            {flight && ring && <Pulses category={draft.category} clock={clock} ring={ring} />}
            {flight === null && (
                <HiddenTexts
                    focusWidth={sizes.inside}
                    mission={draft.mission}
                    planWidth={field.width}
                    time={timeText}
                    onMeasured={(measures) => { setFlight(planFlight(plan, focusPlaces.measure(), sizes, measures, targetText, timeText)); }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    layer: {
        zIndex: 2
    },
    page: {
        backgroundColor: colors.page
    },
    part: {
        position: 'absolute'
    },
    half: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        overflow: 'hidden'
    },
    startLabel: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 12
    },
    centered: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center'
    },
    pulse: {
        borderColor: colors.cta,
        borderRadius: 999
    },
    hidden: {
        position: 'absolute',
        opacity: 0
    },
    measured: {
        position: 'absolute'
    }
});
