import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { restoreSession } from '@/auth/session';
import { authStore } from '@/auth/state';
import { ConfirmModal } from '@/components/ConfirmModal';
import { FloatingMessage } from '@/components/FloatingMessage';
import { Unreachable } from '@/components/Unreachable';
import { resetDashboardData } from '@/dashboard/dashboard';
import { loadLanguage } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { CheckinModal } from '@/rooms/CheckinModal';
import { resetProfileData } from '@/profile/profile';
import { startPresenceReporting, stopPresenceReporting } from '@/profile/presence';
import { resetRoomData } from '@/rooms/room';
import { resetRoomSessionClient } from '@/rooms/room-session';
import { resetRoomsData } from '@/rooms/rooms';
import { checkSavedWork, resetSavedWorkCheck, restoreStore } from '@/session/restore';
import { configureNotifications } from '@/session/notification';
import { resetStreak } from '@/streak/streak';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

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
        void restoreSession();
    }, []);

    useEffect(() => {
        if (status === 'signedIn') {
            void checkSavedWork();
            return;
        }
        resetSavedWorkCheck();
        if (status === 'signedOut') {
            resetDashboardData();
            resetStreak();
            resetRoomSessionClient();
            resetRoomsData();
            resetRoomData();
            resetProfileData();
        }
    }, [status]);

    useEffect(() => {
        if (status !== 'signedIn') return undefined;
        startPresenceReporting();
        return stopPresenceReporting;
    }, [status]);

    useEffect(() => {
        if (isReady) void SplashScreen.hideAsync();
    }, [isReady]);

    if (!isReady) return null;

    return (
        <>
            <StatusBar style="light" />
            {status === 'unreachable' ? <Unreachable /> : (
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}>
                    <Stack.Protected guard={status === 'signedIn'}>
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="room/[id]" />
                        <Stack.Screen name="focus" options={{ gestureEnabled: false, animation: 'fade' }} />
                        <Stack.Screen name="review" options={{ gestureEnabled: false, animation: 'fade' }} />
                        <Stack.Screen name="streak" options={{ gestureEnabled: false, animation: 'fade' }} />
                    </Stack.Protected>
                    <Stack.Protected guard={status === 'signedOut'}>
                        <Stack.Screen name="(auth)" />
                    </Stack.Protected>
                </Stack>
            )}
            <FloatingMessage />
            <ConfirmModal />
            <CheckinModal />
        </>
    );
}
