import { useLayoutEffect } from 'react';
import { LoadingScreen } from './app/LoadingScreen';
import { routeToInitialScreen } from './app/startup';
import { LoginScreen } from './auth/LoginScreen';
import { RegisterScreen } from './auth/RegisterScreen';
import { DashboardScreen } from './dashboard/DashboardScreen';
import { useStore } from './lib/store';
import { PlanScreen } from './session/PlanScreen';
import { SessionScreen } from './session/SessionScreen';
import { ConfirmModal } from './shared/ConfirmModal';
import { FloatingMessage } from './shared/FloatingMessage';
import { screenStore } from './shared/navigation';
import { SettingsScreen } from './settings/SettingsScreen';
import { StreakScreen } from './streak/StreakScreen';

/** Draw the screen that shows now, and the parts that every screen shares. */
export function App() {
    const { screen } = useStore(screenStore);

    useLayoutEffect(() => {
        document.body.dataset.screen = screen;
    }, [screen]);

    return (
        <>
            {screen === 'loading' && <LoadingScreen />}
            {screen === 'register' && <RegisterScreen onSignedIn={routeToInitialScreen} />}
            {screen === 'login' && <LoginScreen onSignedIn={routeToInitialScreen} />}
            {screen === 'plan' && <PlanScreen />}
            {(screen === 'focus' || screen === 'review') && <SessionScreen phase={screen} />}
            {screen === 'streak' && <StreakScreen />}
            {screen === 'dashboard' && <DashboardScreen />}
            {screen === 'settings' && <SettingsScreen />}
            <ConfirmModal />
            <FloatingMessage />
        </>
    );
}
