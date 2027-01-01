import { BlurTargetView } from 'expo-blur';
import { useRef, type ReactNode } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { NavigationBar, type TabName } from '@/components/NavigationBar';
import { colors } from '@/theme';

/**
 * Draw a screen of the navigation bar: its content, with the header and the bar over it.
 *
 * The header and the bar come after the content and outside of it, because that is what lets them blur it.
 */
export function ScreenFrame({ tab, children }: { tab: TabName; children: ReactNode }) {
    const contentRef = useRef<HostInstance | null>(null);

    return (
        <View style={styles.fill}>
            <BlurTargetView ref={contentRef} style={styles.fill}>{children}</BlurTargetView>
            <AppHeader blurTarget={contentRef} />
            <NavigationBar blurTarget={contentRef} current={tab} />
        </View>
    );
}

const styles = StyleSheet.create({
    fill: {
        flex: 1,
        backgroundColor: colors.page
    }
});
