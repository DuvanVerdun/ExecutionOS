import { useEffect, useState, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

/** How far below its place the content starts. */
const START_OFFSET = 16;

/** Draw content that fades in while it rises into its place, after a delay. */
export function RiseIn({ delay, style, children }: { delay: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        const rise = Animated.timing(progress, { toValue: 1, delay, duration: 500, useNativeDriver: true });
        rise.start();
        return () => { rise.stop(); };
    }, [delay, progress]);

    return (
        <Animated.View style={[style, { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [START_OFFSET, 0] }) }] }]}>
            {children}
        </Animated.View>
    );
}
