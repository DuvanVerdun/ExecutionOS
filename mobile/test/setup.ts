import AsyncStorage from '@react-native-async-storage/async-storage';
import { authStore } from '@/auth/state';
import { confirmStore } from '@/confirm';
import { dashboardStore, resetDashboardData } from '@/dashboard/dashboard';
import { languageStore } from '@/i18n/i18n';
import type { Store } from '@/lib/store';
import { messageStore } from '@/message';
import { stopSessionRecords } from '@/session/records';
import { restoreStore } from '@/session/restore';
import { planDraftStore, reviewStore, sessionStore } from '@/session/state';
import { streakCelebrationStore } from '@/streak/celebration';
import { resetStreak, streakStore } from '@/streak/streak';
import { fakeFirebase } from './firebase';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('firebase/app', () => ({ initializeApp: () => ({}) }));
jest.mock('firebase/auth', () => require('./firebase').authModule);
jest.mock('firebase/firestore', () => require('./firebase').firestoreModule);
jest.mock('expo-crypto', () => ({ randomUUID: () => require('node:crypto').randomUUID() }));
jest.mock('expo-router', () => {
    const router = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), navigate: jest.fn(), setParams: jest.fn() };
    return { router, useRouter: () => router, useLocalSearchParams: jest.fn(() => ({})), useFocusEffect: jest.fn() };
});
jest.mock('expo-notifications', () => ({
    AndroidImportance: { HIGH: 4 },
    SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
    setNotificationHandler: jest.fn(),
    setNotificationChannelAsync: jest.fn(),
    getPermissionsAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(),
    scheduleNotificationAsync: jest.fn(),
    cancelScheduledNotificationAsync: jest.fn()
}));

/** Functions that put every store back to the state it started with. */
const restorers: (() => void)[] = [];

/** Remember a store's first state so it can be put back before each test. */
function remember<T extends object>(store: Store<T>): void {
    const initial = store.get();
    restorers.push(() => { store.set(initial); });
}

remember(authStore);
remember(confirmStore);
remember(dashboardStore);
languageStore.set({ language: 'en' });
remember(languageStore);
remember(messageStore);
remember(planDraftStore);
remember(restoreStore);
remember(reviewStore);
remember(sessionStore);
remember(streakCelebrationStore);
remember(streakStore);

beforeEach(async () => {
    resetDashboardData();
    resetStreak();
    restorers.forEach((restore) => { restore(); });
    stopSessionRecords();
    fakeFirebase.reset();
    await AsyncStorage.clear();
});
