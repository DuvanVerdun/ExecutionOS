import { useRouter } from 'expo-router';
import type { ComponentType, RefObject } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarBlur } from '@/components/BarBlur';
import { NAVIGATION_HEIGHT, NAVIGATION_OFFSET } from '@/components/bars';
import { DashboardIcon, PlanIcon, SettingsIcon } from '@/components/icons';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { colors } from '@/theme';

const DESTINATIONS = [
    { name: 'plan', href: '/plan', title: 'nav.plan', Icon: PlanIcon },
    { name: 'dashboard', href: '/dashboard', title: 'nav.dashboard', Icon: DashboardIcon },
    { name: 'settings', href: '/settings', title: 'settings.title', Icon: SettingsIcon }
] as const satisfies readonly { name: string; href: string; title: PlainTranslationKey; Icon: ComponentType<{ color: string }> }[];

/** A screen that the navigation bar opens. */
export type TabName = typeof DESTINATIONS[number]['name'];

/** The share of the window that the bar takes, and the widest it gets. */
const WIDTH_SHARE = 0.8;
const MAX_WIDTH = 320;

interface NavigationBarProps {
    /** The screen that shows. */
    current: TabName;
    /** The content that the bar blurs. */
    blurTarget: RefObject<HostInstance | null>;
}

/** Draw the pill that floats at the bottom, with icons only. Each button has the name of its screen for screen readers. */
export function NavigationBar({ current, blurTarget }: NavigationBarProps) {
    const t = useT();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width: windowWidth } = useWindowDimensions();
    const width = Math.min(windowWidth * WIDTH_SHARE, MAX_WIDTH);

    return (
        <View accessibilityRole="tablist" style={[styles.bar, { width, left: (windowWidth - width) / 2, bottom: insets.bottom + NAVIGATION_OFFSET }]}>
            <BarBlur target={blurTarget} />
            {DESTINATIONS.map(/** Draw the button of one screen. */ ({ name, href, title, Icon }) => {
                const isCurrent = name === current;
                return (
                    <Pressable
                        key={name}
                        accessibilityLabel={t(title)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isCurrent }}
                        style={[styles.button, isCurrent && styles.buttonCurrent]}
                        onPress={() => { if (!isCurrent) router.navigate(href); }}
                    >
                        <Icon color={isCurrent ? colors.white : colors.text} />
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        position: 'absolute',
        flexDirection: 'row',
        gap: 4,
        height: NAVIGATION_HEIGHT,
        padding: 5,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: NAVIGATION_HEIGHT / 2,
        overflow: 'hidden'
    },
    button: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: NAVIGATION_HEIGHT / 2
    },
    buttonCurrent: {
        backgroundColor: colors.border
    }
});
