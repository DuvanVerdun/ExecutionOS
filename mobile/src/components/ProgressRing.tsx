import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/theme';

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
    const isPastTarget = percentage >= 100;
    const radius = (size - thickness) / 2;
    const circumference = 2 * Math.PI * radius;
    const arcFraction = Math.min(1, Math.max(0, isPastTarget ? percentage - 100 : percentage) / 100);
    const center = size / 2;

    return (
        <View style={[styles.ring, { width: size, height: size }]}>
            <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
                <Circle cx={center} cy={center} r={radius} stroke={isPastTarget ? afterTargetColor : colors.border} strokeWidth={thickness} fill="none" />
                <Circle
                    cx={center} cy={center} r={radius} fill="none"
                    stroke={isPastTarget ? colors.white : beforeTargetColor} strokeWidth={thickness}
                    strokeDasharray={`${arcFraction * circumference} ${circumference}`}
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
