import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { authFormStore } from '../auth/forms-state';
import { authStore } from '../auth/state';
import { dashboardStore } from '../dashboard/dashboard';
import { languageStore } from '../i18n/i18n';
import { planDraftStore, sessionStore } from '../session/state';
import { focusStore, reviewStore } from '../session/ui-state';
import { floatingMessageStore } from '../shared/floating-message';
import { screenStore } from '../shared/navigation';
import { streakCelebrationStore } from '../streak/celebration';
import { streakStore } from '../streak/streak';
import type { Store } from '../lib/store';
import { stopSessionRecords } from '../session/records';
import { fakeFirebase } from './firebase';

vi.mock('firebase/app', () => ({ initializeApp: () => ({}) }));
vi.mock('firebase/auth', async () => (await import('./firebase')).authModule);
vi.mock('firebase/firestore', async () => (await import('./firebase')).firestoreModule);

/** Functions that put every store back to the state it started with. */
const restorers: (() => void)[] = [];

/** Remember a store's first state so it can be put back before each test. */
function remember<T extends object>(store: Store<T>): void {
    const initial = store.get();
    restorers.push(() => { store.set(initial); });
}

remember(authFormStore);
remember(authStore);
remember(dashboardStore);
languageStore.set({ language: 'en' });
remember(languageStore);
remember(planDraftStore);
remember(sessionStore);
remember(focusStore);
remember(reviewStore);
remember(floatingMessageStore);
remember(screenStore);
remember(streakStore);
remember(streakCelebrationStore);

beforeEach(() => {
    restorers.forEach((restore) => { restore(); });
    stopSessionRecords();
    fakeFirebase.reset();
    localStorage.clear();
});

afterEach(() => {
    cleanup();
});

Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: { request: (_name: string, callback: () => unknown) => Promise.resolve(callback()) }
});

class IntersectionObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] {
        return [];
    }
}

Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: IntersectionObserverStub });

Object.defineProperty(window, 'visualViewport', { configurable: true, value: null });

class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
}

Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: ResizeObserverStub });

Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined })
});
