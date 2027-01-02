import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { SessionCategory } from '@/types/session';
import { POP } from './motion';

const ICON_SIZE = 20;

/** How far apart two waves are. */
const WAVE_GAP = ICON_SIZE / 4;

interface CategoryPickerProps {
    category: SessionCategory;
    onChange?: (category: SessionCategory) => void;
    ref?: (view: HostInstance | null) => void;
}

/** Draw one wave. It is in the middle of the icon, so the others are this one moved. */
function Wave() {
    return (
        <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={colors.white} strokeWidth={2} strokeLinecap="round">
            <Path d="M3 12c3-2.5 6 2.5 9 0s6 2.5 9 0" />
        </Svg>
    );
}

/** Draw three waves for deep work, and one for shallow work. */
function CategoryIcon({ category }: { category: SessionCategory }) {
    const isDeep = category === 'deep';
    const [depth] = useState(() => new Animated.Value(isDeep ? 1 : 0));

    useEffect(() => {
        const movement = Animated.timing(depth, { toValue: isDeep ? 1 : 0, duration: 350, easing: POP, useNativeDriver: true });
        movement.start();
        return () => { movement.stop(); };
    }, [depth, isDeep]);

    const opacity = depth.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
    return (
        <View style={styles.icon}>
            <Animated.View style={[styles.wave, { transform: [{ translateY: depth.interpolate({ inputRange: [0, 1], outputRange: [0, -WAVE_GAP] }) }] }]}><Wave /></Animated.View>
            {[0, WAVE_GAP].map(/** Draw a wave that only deep work has. */ (place) => (
                <Animated.View
                    key={place}
                    style={[styles.wave, { opacity, transform: [{ translateY: depth.interpolate({ inputRange: [0, 1], outputRange: [place - WAVE_GAP, place] }) }] }]}
                >
                    <Wave />
                </Animated.View>
            ))}
        </View>
    );
}

/** Draw the button that changes between deep and shallow work. */
export function CategoryPicker({ category, onChange, ref }: CategoryPickerProps) {
    const t = useT();
    const name = t(`category.${category}`);
    return (
        <Pressable
            ref={ref}
            accessibilityLabel={`${t('category.label')}: ${name}`}
            accessibilityRole="button"
            style={styles.button}
            onPress={() => { onChange?.(category === 'deep' ? 'shallow' : 'deep'); }}
        >
            <CategoryIcon category={category} />
            <Text numberOfLines={1} style={styles.name}>{name}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        width: 124,
        height: 56,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        backgroundColor: colors.surfaceSelected
    },
    icon: {
        width: ICON_SIZE,
        height: ICON_SIZE
    },
    wave: {
        position: 'absolute'
    },
    name: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 16
    }
});
