import { BlurView } from 'expo-blur';
import { createContext, useContext, type RefObject } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

/** The content that the blur shows. `ScreenFrame` gives the screen, and the calendar gives its days to the summary of a day. */
export const BlurTargetContext = createContext<RefObject<HostInstance | null>>({ current: null });

/**
 * Draw the blurred background of the bars, the menus and the summary cards. It fills its parent, which has to clip it to its shape.
 * It must not be inside the content that it blurs.
 *
 * It looks like the one of the web: a blur of 10 under 35% of color on the bars and the button back to the top, and 80% on everything else. The dark tint and the shade make up that color. Android 11 and older show the color without the blur.
 */
export function BlurBackground({ isLight = false }: { isLight?: boolean }) {
    const target = useContext(BlurTargetContext);

    return (
        <>
            <BlurView blurMethod="dimezisBlurViewSdk31Plus" blurReductionFactor={1} blurTarget={target} intensity={10} style={StyleSheet.absoluteFill} tint="dark" />
            <View style={[StyleSheet.absoluteFill, isLight ? styles.lightShade : styles.shade]} />
        </>
    );
}

const styles = StyleSheet.create({
    lightShade: {
        backgroundColor: 'rgba(20, 20, 20, 0.3)'
    },
    shade: {
        backgroundColor: 'rgba(20, 20, 20, 0.79)'
    }
});
