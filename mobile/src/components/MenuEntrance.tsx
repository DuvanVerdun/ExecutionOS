import { useEffect, useState, type ReactNode } from 'react';
import { Animated, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';

/** How long a menu takes to appear, and how it starts: smaller, and toward the top right. */
const DURATION_MS = 150;
const START_SCALE = 0.9;
const START_SHIFT = 10;

interface MenuEntranceProps {
    accessibilityRole?: AccessibilityRole;
    style: StyleProp<ViewStyle>;
    children: ReactNode;
}

/** Draw a menu that appears like the ones of the web: it fades in and grows from its top right corner to its place. */
export function MenuEntrance({ accessibilityRole, style, children }: MenuEntranceProps) {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        Animated.timing(progress, { toValue: 1, duration: DURATION_MS, useNativeDriver: true }).start();
    }, [progress]);

    return (
        <Animated.View
            accessibilityRole={accessibilityRole}
            style={[style, {
                opacity: progress,
                transformOrigin: 'top right',
                transform: [
                    { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [START_SHIFT, 0] }) },
                    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-START_SHIFT, 0] }) },
                    { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [START_SCALE, 1] }) }
                ]
            }]}
        >
            {children}
        </Animated.View>
    );
}
