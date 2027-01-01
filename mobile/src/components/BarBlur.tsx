import { BlurView } from 'expo-blur';
import type { RefObject } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

/**
 * Draw the blurred background of the header and the navigation bar. It fills its parent, which has to clip it to its shape.
 *
 * It looks like the one of the web: the dark tint and the shade cover 85% together. Android 11 and older show the color without the blur.
 */
export function BarBlur({ target }: { target: RefObject<HostInstance | null> }) {
    return (
        <>
            <BlurView blurMethod="dimezisBlurViewSdk31Plus" blurTarget={target} intensity={64} style={StyleSheet.absoluteFill} tint="dark" />
            <View style={[StyleSheet.absoluteFill, styles.shade]} />
        </>
    );
}

const styles = StyleSheet.create({
    shade: {
        backgroundColor: 'rgba(20, 20, 20, 0.73)'
    }
});
