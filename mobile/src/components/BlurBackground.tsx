import { BlurView } from 'expo-blur';
import { createContext, useContext, type RefObject } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

/** The content that the blur shows. `ScreenFrame` gives the screen, and the calendar gives its days to the summary of a day. */
export const BlurTargetContext = createContext<RefObject<HostInstance | null>>({ current: null });

/** What the background is for: the header and the navigation bar, the button back to the top, or a panel such as a menu or a card. */
type BlurSurface = 'bar' | 'button' | 'panel';

/**
 * How strong the blur of each surface is, from 0 to 100, and the shade over it. The dark tint of the blur and the shade make up the color:
 * 40% on the bars, 35% on the button and 80% on the panels.
 */
const SURFACES: Record<BlurSurface, { intensity: number; shade: string }> = {
    bar: { intensity: 15, shade: 'rgba(20, 20, 20, 0.33)' },
    button: { intensity: 10, shade: 'rgba(20, 20, 20, 0.3)' },
    panel: { intensity: 10, shade: 'rgba(20, 20, 20, 0.79)' }
};

/**
 * Draw the blurred background of the bars, the menus and the summary cards. It fills its parent, which has to clip it to its shape.
 * It must not be inside the content that it blurs.
 *
 * It looks like the one of the web, except that the bars are a little stronger here. Android 11 and older show the color without the blur.
 */
export function BlurBackground({ surface = 'panel' }: { surface?: BlurSurface }) {
    const target = useContext(BlurTargetContext);
    const { intensity, shade } = SURFACES[surface];

    return (
        <>
            <BlurView blurMethod="dimezisBlurViewSdk31Plus" blurReductionFactor={1} blurTarget={target} intensity={intensity} style={StyleSheet.absoluteFill} tint="dark" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: shade }]} />
        </>
    );
}
