import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { watchSignIn } from '@/auth/session';
import { authStore } from '@/auth/state';
import { ConfirmModal } from '@/components/ConfirmModal';
import { FloatingMessage } from '@/components/FloatingMessage';
import { resetDashboardData } from '@/dashboard/dashboard';
import { loadLanguage } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { checkSavedWork, resetSavedWorkCheck, restoreStore } from '@/session/restore';
import { configureNotifications } from '@/session/notification';
import { stopSessionRecords } from '@/session/records';
import { resetStreak } from '@/streak/streak';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

/** Return whether a session was started on Plan. Its screen moves by itself, so it opens without an animation. */
function cameFromPlan(params: object | undefined): boolean {
    return params !== undefined && 'from' in params && params.from === 'plan';
}

/** The first thing the app does: load the fonts and the language, restore the sign-in and the saved work, and show the screens of the user who is signed in or out. */
export default function RootLayout() {
    const [areFontsLoaded] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold });
    const [isLanguageLoaded, setIsLanguageLoaded] = useState(false);
    const { status } = useStore(authStore);
    const { status: savedWorkStatus } = useStore(restoreStore);
    const isReady = areFontsLoaded && isLanguageLoaded && status !== 'starting' && (status !== 'signedIn' || savedWorkStatus === 'done');

    useEffect(() => {
        void loadLanguage().then(() => {
            setIsLanguageLoaded(true);
            void configureNotifications();
        });
        return watchSignIn();
    }, []);

    useEffect(() => {
        if (status === 'signedIn') {
            void checkSavedWork();
            return;
        }
        resetSavedWorkCheck();
        if (status === 'signedOut') {
            stopSessionRecords();
            resetDashboardData();
            resetStreak();
        }
    }, [status]);

    useEffect(() => {
        if (isReady) void SplashScreen.hideAsync();
    }, [isReady]);

    if (!isReady) return null;

    return (
        <>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}>
                <Stack.Protected guard={status === 'signedIn'}>
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="session" options={({ route }) => ({ gestureEnabled: false, animation: cameFromPlan(route.params) ? 'none' : 'fade' })} />
                    <Stack.Screen name="streak" options={{ gestureEnabled: false, animation: 'fade' }} />
                </Stack.Protected>
                <Stack.Protected guard={status === 'signedOut'}>
                    <Stack.Screen name="(auth)" />
                </Stack.Protected>
            </Stack>
            <FloatingMessage />
            <ConfirmModal />
        </>
    );
}
