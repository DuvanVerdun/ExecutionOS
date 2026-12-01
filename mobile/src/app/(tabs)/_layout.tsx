import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useEffect, type ComponentType } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { DashboardIcon, PlanIcon, UserIcon } from '@/components/icons';
import { useT, type TranslationKey } from '@/i18n/i18n';
import { restoreSavedWork } from '@/session/restore';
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

const TABS = [
    { name: 'plan', title: 'nav.plan', Icon: PlanIcon },
    { name: 'dashboard', title: 'nav.dashboard', Icon: DashboardIcon },
    { name: 'settings', title: 'settings.title', Icon: UserIcon }
] as const satisfies readonly { name: string; title: TranslationKey; Icon: ComponentType<{ color: string }> }[];

/**
 * The screens of someone who is signed in, with the tab bar at the bottom. It shows icons only, and each tab has its name for screen readers.
 * When it opens, it loads the streak and brings back the work that was left unfinished. Each time the app comes back, it sends the sessions that waited.
 */
export default function TabsLayout() {
    const t = useT();
    const router = useRouter();

    useEffect(() => {
        void loadStreak();
        void restoreSavedWork().then(/** Open the screen of the work that came back. */ (screen) => {
            if (screen === 'focus') router.push('/focus');
            if (screen === 'review') router.push('/review');
        });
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
                tabBarStyle: styles.bar,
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
    pill: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 72,
        height: 44,
        borderRadius: 12
    },
    pillFocused: {
        backgroundColor: colors.surfaceSelected
    }
});
