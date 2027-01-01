import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { takeRestoredScreen } from '@/session/restore';
import { syncOfflineWork } from '@/session/sync';
import { loadStreak } from '@/streak/streak';
import { colors } from '@/theme';

/**
 * The screens of someone who is signed in, that the navigation bar opens. Each one draws the bar itself, with `ScreenFrame`, so the bar can blur its content.
 *
 * When it opens, it loads the streak and opens the work that was left unfinished. Each time the app comes back, it sends the sessions that waited.
 */
export default function TabsLayout() {
    const router = useRouter();

    useEffect(() => {
        void loadStreak();
        const restoredScreen = takeRestoredScreen();
        if (restoredScreen === 'focus') router.push('/focus');
        if (restoredScreen === 'review') router.push('/review');
        const subscription = AppState.addEventListener('change', /** Send the waiting sessions when the app comes back. */ (state) => {
            if (state === 'active') void syncOfflineWork();
        });
        return () => { subscription.remove(); };
    }, [router]);

    return (
        <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.page } }} tabBar={() => null}>
            <Tabs.Screen name="plan" />
            <Tabs.Screen name="dashboard" />
            <Tabs.Screen name="settings" />
        </Tabs>
    );
}
