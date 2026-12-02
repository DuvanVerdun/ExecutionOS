import { useRouter } from 'expo-router';
import { Tabs, type BottomTabBarButtonProps } from 'expo-router/tabs';
import { useEffect, type ComponentType } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DashboardIcon, PlanIcon, RoomsIcon, UserIcon } from '@/components/icons';
import { useT, type TranslationKey } from '@/i18n/i18n';
import { openOwnProfile } from '@/profile/profile';
import { joinPendingRoom } from '@/rooms/join';
import { takeRestoredScreen } from '@/session/restore';
import { syncOfflineWork } from '@/session/sync';
import { loadStreak } from '@/streak/streak';
import { colors } from '@/theme';

interface TabIconProps {
    Icon: ComponentType<{ color: string }>;
    isFocused: boolean;
}

/** Draw the icon of a tab. The tab of the screen that shows has a lighter icon on a pill. */
function TabIcon({ Icon, isFocused }: TabIconProps) {
    return (
        <View style={[styles.pill, isFocused && styles.pillFocused]}>
            <Icon color={isFocused ? colors.white : colors.text} />
        </View>
    );
}

/** Draw the touch area of a tab. The tab bar of the library puts the icon at the top of it, so the pill is centered here instead. */
function TabButton({ children, onPress, onLongPress, accessibilityLabel, accessibilityState }: BottomTabBarButtonProps) {
    return (
        <Pressable
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="tab"
            accessibilityState={accessibilityState}
            style={styles.tab}
            onLongPress={onLongPress}
            onPress={onPress}
        >
            {children}
        </Pressable>
    );
}

/** The size of the pill of a tab. The icon box of the tab bar takes the same size. */
const PILL_WIDTH = 72;
const PILL_HEIGHT = 44;

/** The space above and below the pills in the tab bar. */
const BAR_PADDING = 12;
const ITEM_HEIGHT = PILL_HEIGHT + 2 * BAR_PADDING;

const TABS = [
    { name: 'plan', title: 'nav.plan', Icon: PlanIcon },
    { name: 'dashboard', title: 'nav.dashboard', Icon: DashboardIcon },
    { name: 'rooms', title: 'nav.rooms', Icon: RoomsIcon },
    { name: 'profile', title: 'header.openProfile', Icon: UserIcon }
] as const satisfies readonly { name: string; title: TranslationKey; Icon: ComponentType<{ color: string }> }[];

/**
 * The screens of someone who is signed in, with the tab bar at the bottom. It shows icons only, and each tab has its name for screen readers.
 * Touching the Profile tab always shows the user's own profile, also when it is already open on someone else's.
 * When it opens, it loads the streak, opens the work that was left unfinished, or joins the room of a link that the user came with. Each time the app comes back, it sends the sessions that waited.
 */
export default function TabsLayout() {
    const t = useT();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    useEffect(() => {
        void loadStreak();
        const restoredScreen = takeRestoredScreen();
        if (restoredScreen === 'focus') router.push('/focus');
        if (restoredScreen === 'review') router.push('/review');
        if (restoredScreen === null) void joinPendingRoom();
        const subscription = AppState.addEventListener('change', /** Send the waiting sessions when the app comes back. */ (state) => {
            if (state === 'active') void syncOfflineWork();
        });
        return () => { subscription.remove(); };
    }, [router]);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: [styles.bar, { height: ITEM_HEIGHT + insets.bottom }],
                tabBarButton: TabButton,
                tabBarIconStyle: styles.icon,
                sceneStyle: { backgroundColor: colors.page }
            }}
        >
            {TABS.map(/** Draw the tab of one screen. */ ({ name, title, Icon }) => (
                <Tabs.Screen
                    key={name}
                    name={name}
                    options={{
                        title: t(title),
                        tabBarAccessibilityLabel: t(title),
                        tabBarIcon: ({ focused }) => <TabIcon Icon={Icon} isFocused={focused} />
                    }}
                    listeners={name === 'profile' ? { tabPress: () => { void openOwnProfile(); } } : undefined}
                />
            ))}
        </Tabs>
    );
}

const styles = StyleSheet.create({
    bar: {
        borderTopColor: colors.border,
        backgroundColor: colors.surface
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    icon: {
        width: PILL_WIDTH,
        height: PILL_HEIGHT
    },
    pill: {
        alignItems: 'center',
        justifyContent: 'center',
        width: PILL_WIDTH,
        height: PILL_HEIGHT,
        borderRadius: 12
    },
    pillFocused: {
        backgroundColor: colors.surfaceSelected
    }
});
