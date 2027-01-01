import type { ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useShownValue, type Timing } from './motion';

interface EnteringProps {
    isShown: boolean;
    timing: Timing;
    /** Whether it rises into its place or grows in it. */
    from: 'below' | 'small';
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
}

/** Draw what only one side of the session screen has. It comes in after its delay, and leaves at once when the other side comes. */
export function Entering({ isShown, timing, from, style, children }: EnteringProps) {
    const shown = useShownValue(isShown, timing);
    const movement = from === 'below'
        ? { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }
        : { scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) };

    return (
        <Animated.View style={[style, { opacity: shown.interpolate({ inputRange: [0, 0.8], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [movement] }]}>
            {children}
        </Animated.View>
    );
}
