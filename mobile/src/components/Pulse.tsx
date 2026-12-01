import { useEffect, useState, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

/** Draw a placeholder that pulses between dim and bright while something loads. */
export function Pulse({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
    const [opacity] = useState(() => new Animated.Value(0.8));

    useEffect(() => {
        const pulse = Animated.loop(Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 900, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.8, duration: 900, useNativeDriver: true })
        ]));
        pulse.start();
        return () => { pulse.stop(); };
    }, [opacity]);

    return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
