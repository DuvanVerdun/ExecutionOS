import { useEffect, useState, type ReactNode } from 'react';
import { Animated, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { PANEL_ANIMATION_MS } from '@/config';

/** How small a panel starts. */
const START_SCALE = 0.9;

interface AnimatedPanelProps {
    /** True while the panel closes. */
    isLeaving: boolean;
    /** Where the panel comes from, as a distance from its place. */
    from: { x: number; y: number };
    /** The point of the panel that stays still while it grows. */
    origin: 'top right' | 'bottom';
    accessibilityRole?: AccessibilityRole;
    style: StyleProp<ViewStyle>;
    children: ReactNode;
}

/** Draw a menu or a card that appears like the ones of the web: it fades in and grows into its place, and leaves the same way. */
export function AnimatedPanel({ isLeaving, from, origin, accessibilityRole, style, children }: AnimatedPanelProps) {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        Animated.timing(progress, { toValue: isLeaving ? 0 : 1, duration: PANEL_ANIMATION_MS, useNativeDriver: true }).start();
    }, [isLeaving, progress]);

    return (
        <Animated.View
            accessibilityRole={accessibilityRole}
            pointerEvents={isLeaving ? 'none' : 'auto'}
            style={[style, {
                opacity: progress,
                transformOrigin: origin,
                transform: [
                    { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [from.x, 0] }) },
                    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [from.y, 0] }) },
                    { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [START_SCALE, 1] }) }
                ]
            }]}
        >
            {children}
        </Animated.View>
    );
}
