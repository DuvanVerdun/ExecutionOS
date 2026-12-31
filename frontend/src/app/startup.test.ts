import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { saveLastScreen } from '../shared/last-screen';
import { addBeforeSwitchHook, getCurrentScreenName, navigateTo, screenStore } from '../shared/navigation';
import { sessionStore } from '../session/state';
import { initializeStreakState } from '../streak/streak';
import { registerNavigationHooks } from './hooks';
import { routeToInitialScreen } from './startup';

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
    screenStore.set({ screen: 'loading' });
    sessionStorage.clear();
    initializeStreakState();
});

describe('opening the app', () => {
    it('opens Plan when there is no last screen', async () => {
        await routeToInitialScreen();
        expect(getCurrentScreenName()).toBe('plan');
    });

    it('opens the Dashboard when the user was there', async () => {
        saveLastScreen('u1', 'dashboard');
        await routeToInitialScreen();
        expect(getCurrentScreenName()).toBe('dashboard');
    });

    it('opens Plan when the last screen belongs to another account', async () => {
        saveLastScreen('u2', 'dashboard');
        await routeToInitialScreen();
        expect(getCurrentScreenName()).toBe('plan');
    });

    it('opens Focus, paused, when a session was running', async () => {
        localStorage.setItem('executionOS_activeSession', JSON.stringify({
            mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 60, startTimestamp: new Date().toISOString(),
            pauseStartTimestamp: '', pausedTimeSeconds: 0, userId: 'u1', pendingSubmission: null
        }));
        await routeToInitialScreen();
        expect(getCurrentScreenName()).toBe('focus');
        expect(sessionStore.get().active.currentMission).toBe('Write');
    });

    it('shows Login when nobody is signed in', async () => {
        authStore.set({ userId: null });
        saveLastScreen('u1', 'dashboard');
        await routeToInitialScreen();
        expect(getCurrentScreenName()).toBe('login');
    });
});

describe('remembering the screen', () => {
    it('saves each header screen that the user opens, and not Focus', () => {
        registerNavigationHooks();
        const seen: string[] = [];
        addBeforeSwitchHook(/** Record the screen that is about to show. */ (next) => { seen.push(next); });
        screenStore.set({ screen: 'plan' });
        navigateTo('dashboard', 'plan');
        navigateTo('plan', 'dashboard');
        navigateTo('focus', 'plan');
        expect(seen).toEqual(['dashboard', 'plan', 'focus']);
        expect(sessionStorage.getItem('executionOS_lastScreen')).toBe('{"userId":"u1","screen":"plan"}');
    });

    it('saves nothing when nobody is signed in', () => {
        registerNavigationHooks();
        authStore.set({ userId: null });
        screenStore.set({ screen: 'plan' });
        navigateTo('dashboard', 'plan');
        expect(sessionStorage.getItem('executionOS_lastScreen')).toBeNull();
    });
});
