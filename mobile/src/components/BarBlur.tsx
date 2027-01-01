import { BlurView } from 'expo-blur';
import { createContext, useContext, type RefObject } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

/** The content that the blur shows. `ScreenFrame` gives it. */
export const BlurTargetContext = createContext<RefObject<HostInstance | null>>({ current: null });

/**
 * Draw the blurred background of the header, the navigation bar and the button that goes back to the top. It fills its parent, which has to clip it to its shape.
 *
 * It looks like the one of the web: a blur of 5 under 35% of color. The dark tint and the shade make up that color. Android 11 and older show the color without the blur.
 */
export function BarBlur() {
    const target = useContext(BlurTargetContext);

    return (
        <>
            <BlurView blurMethod="dimezisBlurViewSdk31Plus" blurReductionFactor={1} blurTarget={target} intensity={5} style={StyleSheet.absoluteFill} tint="dark" />
            <View style={[StyleSheet.absoluteFill, styles.shade]} />
        </>
    );
}

const styles = StyleSheet.create({
    shade: {
        backgroundColor: 'rgba(20, 20, 20, 0.33)'
    }
});
