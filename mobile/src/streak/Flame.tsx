import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { colors } from '@/theme';

/** The size of the drawing. Every position and shape of the flame is in its units. */
const DRAWING = { width: 240, height: 290 };
const VIEW_BOX = `0 0 ${DRAWING.width} ${DRAWING.height}`;

/** The point of the drawing where the flame stands. It grows, hops and sways from there. */
const BASE = `50% ${(262 / DRAWING.height) * 100}%`;

/** The shape of the flame as its tips lean to one side and the other. The first and the last are the same, so it loops. */
const BODY_SHAPES = [
    'M120 262C62 262 28 222 28 170C28 122 62 104 72 62C88 80 94 92 96 110C112 84 122 50 112 14C164 42 212 104 212 172C212 224 176 262 120 262Z',
    'M120 262C62 262 28 222 28 170C25 128 62 104 58 74C88 80 94 92 96 110C112 84 130 54 132 8C164 42 212 104 212 172C212 224 176 262 120 262Z',
    'M120 262C62 262 28 222 28 170C30 120 62 104 80 58C88 80 94 92 96 110C112 84 112 48 98 20C164 42 212 104 212 172C212 224 176 262 120 262Z',
    'M120 262C62 262 28 222 28 170C28 122 62 104 72 62C88 80 94 92 96 110C112 84 122 50 112 14C164 42 212 104 212 172C212 224 176 262 120 262Z'
];

const HEART_SHAPES = [
    'M120 262C88 262 70 240 70 214C70 184 100 172 112 138C140 160 170 184 170 214C170 240 152 262 120 262Z',
    'M120 262C88 262 70 240 70 214C70 188 104 176 124 146C144 166 170 186 170 214C170 240 152 262 120 262Z',
    'M120 262C88 262 70 240 70 214C70 184 100 172 112 138C140 160 170 184 170 214C170 240 152 262 120 262Z'
];

/** The sparks that rise from the flame: where they start, how big they are, and when they start. */
const EMBERS = [
    { x: 44, y: 110, radius: 4, delay: 1100 },
    { x: 92, y: 60, radius: 3, delay: 1900 },
    { x: 158, y: 60, radius: 4.5, delay: 1400 },
    { x: 196, y: 110, radius: 3, delay: 2300 },
    { x: 214, y: 150, radius: 4, delay: 1700 }
] as const;

const IGNITE_DELAY_MS = 200;
const HOP_DELAY_MS = 1100;

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** When the flame hops: once after it lights up, one hop after another, or never. */
type FlameHops = 'once' | 'repeat' | 'none';

/** Return a value that runs from 0 to 1 once, after a delay. */
function useRun(delay: number, duration: number, easing: (value: number) => number): Animated.Value {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        const run = Animated.timing(progress, { toValue: 1, delay, duration, easing, useNativeDriver: true });
        run.start();
        return () => { run.stop(); };
    }, [progress, delay, duration, easing]);

    return progress;
}

/** Return a value that runs from 0 to 1 with each hop: one after the flame lights up, one after another, or none. */
function useHop(hops: FlameHops): Animated.Value {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        if (hops === 'none') return undefined;
        const hop = Animated.timing(progress, { toValue: 1, delay: hops === 'once' ? HOP_DELAY_MS : 0, duration: 800, easing: Easing.linear, useNativeDriver: true });
        const run = hops === 'once' ? hop : Animated.loop(hop);
        run.start();
        return () => {
            run.stop();
            progress.setValue(0);
        };
    }, [progress, hops]);

    return progress;
}

/** Return a value that springs to a size when it changes. */
function useSpring(size: number): Animated.Value {
    const [value] = useState(() => new Animated.Value(size));

    useEffect(() => {
        const spring = Animated.spring(value, { toValue: size, friction: 5, useNativeDriver: true });
        spring.start();
        return () => { spring.stop(); };
    }, [value, size]);

    return value;
}

/** Return a value that runs from 0 to 1 again and again. Shapes cannot move on the native side, so they ask for `isShape`. */
function useLoop(duration: number, { isShape = false, delay = 0 } = {}): Animated.Value {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        const loop = Animated.sequence([
            Animated.delay(delay),
            Animated.loop(Animated.timing(progress, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: !isShape }))
        ]);
        loop.start();
        return () => { loop.stop(); };
    }, [progress, duration, isShape, delay]);

    return progress;
}

/** Draw one shape of the flame, which moves between the shapes given and comes back to the first. */
function FlameShape({ shapes, color, duration }: { shapes: string[]; color: string; duration: number }) {
    const progress = useLoop(duration, { isShape: true });
    const steps = shapes.map(/** Place each shape along the loop. */ (_, index) => index / (shapes.length - 1));
    return (
        <Svg viewBox={VIEW_BOX} style={[StyleSheet.absoluteFill, styles.overflowing]}>
            <AnimatedPath d={progress.interpolate({ inputRange: steps, outputRange: shapes, easing: Easing.inOut(Easing.ease) })} fill={color} />
        </Svg>
    );
}

/** Draw one spark that rises and fades, again and again. `scale` is how big the drawing is on the screen. */
function Ember({ x, y, radius, delay, scale }: { x: number; y: number; radius: number; delay: number; scale: number }) {
    const progress = useLoop(2600, { delay });
    return (
        <Animated.View
            style={[styles.ember, {
                left: (x - radius) * scale,
                top: (y - radius) * scale,
                width: 2 * radius * scale,
                height: 2 * radius * scale,
                borderRadius: radius * scale,
                opacity: progress.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.9, 0] }),
                transform: [
                    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -130 * scale] }) },
                    { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) }
                ]
            }]}
        />
    );
}

interface FlameProps {
    /** The size of the flame in its box, from 0 to 1. */
    size: number;
    /** The height of the box. */
    height: number;
    hops: FlameHops;
}

/** Draw the big flame. It lights up, hops when it is told to, and keeps burning. */
export function Flame({ size, height, hops }: FlameProps) {
    const scale = height / DRAWING.height;
    const ignite = useRun(IGNITE_DELAY_MS, 800, Easing.out(Easing.back(1.5)));
    const hop = useHop(hops);
    const spring = useSpring(size);
    const sway = useLoop(5600);
    const hopSteps = [0, 0.18, 0.48, 0.78, 1];

    return (
        <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: DRAWING.width * scale, height, transformOrigin: 'bottom', transform: [{ scale: spring }] }}
        >
            <Animated.View style={[StyleSheet.absoluteFill, styles.shadow, { transform: [{ scale: hop.interpolate({ inputRange: hopSteps, outputRange: [1, 0.9, 0.7, 0.9, 1] }) }] }]}>
                <Svg viewBox={VIEW_BOX} style={StyleSheet.absoluteFill}>
                    <Ellipse cx={120} cy={268} rx={84} ry={13} fill={colors.surfaceSelected} />
                </Svg>
            </Animated.View>
            <Animated.View
                style={[StyleSheet.absoluteFill, styles.flame, {
                    opacity: ignite.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: 'clamp' }),
                    transform: [
                        { scaleX: ignite.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
                        { scaleY: ignite.interpolate({ inputRange: [0, 1], outputRange: [0.05, 1] }) }
                    ]
                }]}
            >
                {EMBERS.map(/** Draw one spark. */ (ember) => <Ember key={ember.x} {...ember} scale={scale} />)}
                <Animated.View
                    style={[StyleSheet.absoluteFill, styles.flame, {
                        transform: [
                            { translateY: hop.interpolate({ inputRange: hopSteps, outputRange: [0, 0, -16 * scale, 0, 0] }) },
                            { scaleX: hop.interpolate({ inputRange: hopSteps, outputRange: [1, 1.14, 0.94, 1.07, 1] }) },
                            { scaleY: hop.interpolate({ inputRange: hopSteps, outputRange: [1, 0.84, 1.06, 0.94, 1] }) }
                        ]
                    }]}
                >
                    <Animated.View
                        style={[StyleSheet.absoluteFill, styles.flame, {
                            transform: [
                                { scale: 1.12 },
                                { rotate: sway.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-3deg', '4deg', '-3deg'] }) }
                            ]
                        }]}
                    >
                        <FlameShape shapes={BODY_SHAPES} color={colors.rewardDark} duration={3100} />
                    </Animated.View>
                    <FlameShape shapes={BODY_SHAPES} color={colors.reward} duration={2400} />
                    <FlameShape shapes={HEART_SHAPES} color={colors.rewardLight} duration={3400} />
                </Animated.View>
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    overflowing: {
        overflow: 'visible'
    },
    shadow: {
        transformOrigin: `50% ${(268 / DRAWING.height) * 100}%`
    },
    flame: {
        transformOrigin: BASE
    },
    ember: {
        position: 'absolute',
        backgroundColor: colors.reward
    }
});
