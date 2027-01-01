import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useArc } from '@/components/ProgressRing';
import { colors } from '@/theme';
import { MOVE_MS, SETTLE, TRAVEL, useDrawnLine, useShownValue, type SessionPhase, type Timing } from './motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const THICKNESS = 5;
const BOLD_THICKNESS = 10;

/** The length of a dash that goes around the whole ring, and the same for the gap after it. */
const FULL_DASH = 2 * Math.PI * 50;

const THICKEN: Timing = { delay: 80, duration: MOVE_MS, easing: TRAVEL };
const DRAW_PARTIAL_ARC: Timing = { delay: 500, duration: 900, easing: TRAVEL };
const CELEBRATE: Timing = { delay: 600, duration: 1300, easing: SETTLE };
const END_AT_ONCE: Timing = { delay: 0, duration: 0, easing: Easing.linear };

/** The sparks that leave the ring when the target is reached: their angle, and how big they are. */
const SPARKS = Array.from({ length: 12 }, (_, index) => ({ angle: 15 + index * 30, radius: index % 2 === 0 ? 1 : 1.4 }));

interface SessionRingProps {
    size: number;
    percentage: number;
    phase: SessionPhase;
    /** True when the ring gets twice as thick on Review. */
    isBoldOnReview: boolean;
}

/**
 * Draw how much of the target a session reached. Past the target, the ring is teal and a white arc runs around it again.
 * On Review, the arc of a session that did not reach its target is red.
 * Each layer draws its own ring, and both look the same at any moment, so one can take the place of the other.
 */
export function SessionRing({ size, percentage, phase, isBoldOnReview }: SessionRingProps) {
    const isReviewed = phase === 'review';
    const { arc, isPastTarget } = useArc(percentage);
    const boldness = useShownValue(isReviewed, THICKEN, THICKEN, true);
    const partialArc = useDrawnLine(isReviewed, DRAW_PARTIAL_ARC);
    const thickness = boldness.interpolate({ inputRange: [0, 1], outputRange: [THICKNESS, isBoldOnReview ? BOLD_THICKNESS : THICKNESS] });
    const radius = Animated.subtract(50, Animated.divide(thickness, 2));
    const arcLength = Animated.multiply(arc, Animated.multiply(radius, 2 * Math.PI));
    const arcProps = { cx: 50, cy: 50, r: radius, fill: 'none', strokeWidth: thickness, strokeDasharray: `${FULL_DASH} ${FULL_DASH}`, transform: 'rotate(-90 50 50)' };

    return (
        <Svg width={size} height={size} viewBox="0 0 100 100">
            <AnimatedCircle cx={50} cy={50} r={radius} fill="none" stroke={isPastTarget ? colors.reward : colors.border} strokeWidth={thickness} />
            <AnimatedCircle {...arcProps} stroke={colors.white} strokeDashoffset={Animated.subtract(FULL_DASH, arcLength)} />
            {!isPastTarget && (
                <AnimatedCircle
                    {...arcProps}
                    opacity={partialArc.opacity}
                    stroke={colors.cta}
                    strokeDashoffset={Animated.subtract(FULL_DASH, Animated.multiply(arcLength, partialArc.drawn))}
                />
            )}
        </Svg>
    );
}

/** Draw the two waves and the sparks that leave the ring when the session reached its target. They play once, when Review comes. */
export function RingCelebration({ size, isShown }: { size: number; isShown: boolean }) {
    const progress = useShownValue(isShown, CELEBRATE, END_AT_ONCE);
    const unit = size / 100;

    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[0, 0.15].map(/** Draw a wave that grows out of the ring. The second one leaves later. */ (start, index) => (
                <Animated.View
                    key={start}
                    style={[styles.wave, {
                        borderWidth: index === 0 ? unit : unit / 2,
                        opacity: progress.interpolate({ inputRange: [start, start + 0.01, start + 0.85], outputRange: [0, 0.7, 0], extrapolate: 'clamp' }),
                        transform: [{ scale: progress.interpolate({ inputRange: [start, start + 0.85], outputRange: [1, 1.4], extrapolate: 'clamp' }) }]
                    }]}
                />
            ))}
            {SPARKS.map(/** Draw a spark on the ring, which flies away from its center. */ ({ angle, radius }) => (
                <Animated.View
                    key={angle}
                    style={[styles.spark, {
                        top: size / 2 - radius * unit,
                        left: size / 2 - radius * unit,
                        width: radius * unit * 2,
                        height: radius * unit * 2,
                        opacity: progress.interpolate({ inputRange: [0, 0.01, 0.9], outputRange: [0, 1, 0], extrapolate: 'clamp' }),
                        transform: [
                            { rotate: `${angle}deg` },
                            { translateY: progress.interpolate({ inputRange: [0, 0.9], outputRange: [-48 * unit, -70 * unit], extrapolate: 'clamp' }) }
                        ]
                    }]}
                />
            ))}
        </View>
    );
}

/** Return the opacity of a ring that breathes slowly while it is active. */
export function useBreathing(isActive: boolean): Animated.Value {
    const [opacity] = useState(() => new Animated.Value(1));

    useEffect(() => {
        if (!isActive) return;
        const breathing = Animated.sequence([
            Animated.delay(1500),
            Animated.loop(Animated.sequence([
                Animated.timing(opacity, { toValue: 0.55, duration: 1600, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 1, duration: 1600, useNativeDriver: true })
            ]))
        ]);
        breathing.start();
        return () => {
            breathing.stop();
            opacity.setValue(1);
        };
    }, [isActive, opacity]);

    return opacity;
}

const styles = StyleSheet.create({
    wave: {
        ...StyleSheet.absoluteFill,
        borderColor: colors.reward,
        borderRadius: 999
    },
    spark: {
        position: 'absolute',
        borderRadius: 999,
        backgroundColor: colors.reward
    }
});
