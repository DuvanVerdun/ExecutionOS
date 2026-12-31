import { isHeaderScreenName, type HeaderScreenName } from '../types/screens';

const STORAGE_KEY = 'executionOS_lastScreen';

/** Remember the header screen that the user opened. The browser forgets it when the tab closes. */
export function saveLastScreen(userId: string, screen: HeaderScreenName): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ userId, screen }));
    } catch (error) {
        console.error('Could not remember the last screen:', error);
    }
}

/** Return the screen that this user opened last, or null when there is none or it cannot be trusted. */
export function loadLastScreen(userId: string): HeaderScreenName | null {
    try {
        const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
        if (typeof saved !== 'object' || saved === null) return null;
        if (!('userId' in saved) || saved.userId !== userId || !('screen' in saved)) return null;
        return typeof saved.screen === 'string' && isHeaderScreenName(saved.screen) ? saved.screen : null;
    } catch (error) {
        console.error('Could not read the last screen:', error);
        return null;
    }
}

/** Forget the remembered place. */
export function clearLastScreen(): void {
    try {
        sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Could not forget the last screen:', error);
    }
}
