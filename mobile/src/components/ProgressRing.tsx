import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, useAnimatedValue, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/theme';

/** How long the arc takes to reach a new value. It matches the web, and the timer that ticks once a second. */
const ARC_DURATION_MS = 1000;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Return how much of a ring its arc fills, from 0 to 1, and whether the session is past its target.
 * The arc moves to each new value smoothly, except when it starts a new lap, where it begins again from the top.
 */
export function useArc(percentage: number): { arc: Animated.Value; isPastTarget: boolean } {
    const isPastTarget = percentage >= 100;
    const arcFraction = Math.min(1, Math.max(0, isPastTarget ? percentage - 100 : percentage) / 100);
    const arc = useAnimatedValue(arcFraction);
    const wasPastTarget = useRef(isPastTarget);

    useEffect(() => {
        if (wasPastTarget.current !== isPastTarget) {
            wasPastTarget.current = isPastTarget;
            arc.setValue(arcFraction);
            return;
        }
        Animated.timing(arc, { toValue: arcFraction, duration: ARC_DURATION_MS, easing: Easing.linear, useNativeDriver: false }).start();
    }, [arc, arcFraction, isPastTarget]);

    return { arc, isPastTarget };
}

interface ProgressRingProps {
    /** The width and height of the ring. */
    size: number;
    /** How thick the ring is. */
    thickness: number;
    percentage: number;
    /** The color of the filled part before the target is reached. */
    beforeTargetColor: string;
    /** The color of the whole ring after the target is passed. */
    afterTargetColor: string;
    children?: ReactNode;
}

/** Draw the completion of a session as a ring. Past the target, the ring turns to the second color and a white arc runs around it again. */
export function ProgressRing({ size, thickness, percentage, beforeTargetColor, afterTargetColor, children }: ProgressRingProps) {
    const { arc, isPastTarget } = useArc(percentage);
    const radius = (size - thickness) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    return (
        <View style={[styles.ring, { width: size, height: size }]}>
            <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
                <Circle cx={center} cy={center} r={radius} stroke={isPastTarget ? afterTargetColor : colors.border} strokeWidth={thickness} fill="none" />
                <AnimatedCircle
                    cx={center} cy={center} r={radius} fill="none"
                    stroke={isPastTarget ? colors.white : beforeTargetColor} strokeWidth={thickness}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={arc.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] })}
                    transform={`rotate(-90 ${center} ${center})`}
                />
            </Svg>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    ring: {
        alignItems: 'center',
        justifyContent: 'center'
    }
});
