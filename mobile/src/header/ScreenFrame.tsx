import { BlurTargetView } from 'expo-blur';
import { useRef, type ReactNode } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import { AppHeader } from '@/header/AppHeader';
import { BlurTargetContext } from '@/components/BlurBackground';
import { MenuFrameContext } from '@/components/DropdownMenu';
import { NavigationBar, type TabName } from '@/header/NavigationBar';
import { colors } from '@/theme';

interface ScreenFrameProps {
    tab: TabName;
    children: ReactNode;
    /** What floats over the content and blurs it, besides the header and the bar. */
    overlay?: ReactNode;
}

/**
 * Draw a screen of the navigation bar: its content, with the header and the bar over it.
 *
 * The header and the bar come after the content and outside of it, because that is what lets them blur it.
 */
export function ScreenFrame({ tab, children, overlay }: ScreenFrameProps) {
    const frameRef = useRef<HostInstance>(null);
    const contentRef = useRef<HostInstance | null>(null);

    return (
        <MenuFrameContext value={frameRef}>
            <BlurTargetContext value={contentRef}>
                <View ref={frameRef} style={styles.fill}>
                    <BlurTargetView ref={contentRef} style={styles.fill}>{children}</BlurTargetView>
                    <AppHeader />
                    <NavigationBar current={tab} />
                    {overlay}
                </View>
            </BlurTargetContext>
        </MenuFrameContext>
    );
}

const styles = StyleSheet.create({
    fill: {
        flex: 1,
        backgroundColor: colors.page
    }
});
