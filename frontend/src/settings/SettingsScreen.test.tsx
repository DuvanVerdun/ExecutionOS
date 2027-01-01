import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { languageStore } from '../i18n/i18n';
import { screenStore } from '../shared/navigation';
import { initializeStreakState } from '../streak/streak';
import { SettingsScreen } from './SettingsScreen';

beforeEach(() => {
    initializeStreakState();
    authStore.set({ userId: 'u1' });
    screenStore.set({ screen: 'settings' });
    vi.spyOn(window, 'matchMedia').mockImplementation(/** Answer as a phone does. */ (query) => ({
        matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined
    }) as unknown as MediaQueryList);
});

describe('the settings screen', () => {
    it('is the third button of the navigation, and has no settings menu', () => {
        render(<SettingsScreen />);
        expect(screen.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(1);
    });

    it('changes the language', async () => {
        render(<SettingsScreen />);
        await userEvent.click(screen.getByRole('button', { name: 'Español' }));
        expect(languageStore.get().language).toBe('es');
        expect(screen.getByRole('button', { name: 'Español' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('opens the password modal', async () => {
        render(<SettingsScreen />);
        await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('goes back to Plan from the navigation', async () => {
        render(<SettingsScreen />);
        await userEvent.click(screen.getByRole('button', { name: 'Plan' }));
        expect(screenStore.get().screen).toBe('plan');
    });
});
