import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { initializeStreakState } from '../streak/streak';
import { authStore } from '../auth/state';
import { dashboardStore } from '../dashboard/dashboard';
import type { HeaderScreenName } from '../types/screens';
import { Header } from './Header';
import { screenStore } from '../shared/navigation';

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    initializeStreakState();
    authStore.set({ userId: 'u1' });
});

describe('Header navigation', () => {
    it.each([
        ['plan', 'Plan'],
        ['dashboard', 'Dashboard']
    ] as const satisfies readonly (readonly [HeaderScreenName, string])[])('shows the two buttons and marks the current one on %s', (screenName, current) => {
        render(<Header screen={screenName} className="plan-header" />);
        const buttons = screen.getAllByRole('button').filter(/** Keep the navigation buttons. */ (button) => button.classList.contains('header-nav-btn'));
        expect(buttons.map(/** Read a button's text. */ (button) => button.textContent)).toEqual(['Plan', 'Dashboard']);
        expect(buttons.filter(/** Keep the marked buttons. */ (button) => button.getAttribute('aria-current') === 'page').map(/** Read a button's text. */ (button) => button.textContent)).toEqual([current]);
    });

    it('does nothing when the current screen button is clicked', async () => {
        screenStore.set({ screen: 'plan' });
        render(<Header screen="plan" className="plan-header" />);
        await userEvent.click(screen.getByRole('button', { name: 'Plan' }));
        expect(screenStore.get().screen).toBe('plan');
    });

    it('goes to Plan', async () => {
        screenStore.set({ screen: 'dashboard' });
        render(<Header screen="dashboard" className="dashboard-header" />);
        await userEvent.click(screen.getByRole('button', { name: 'Plan' }));
        expect(screenStore.get().screen).toBe('plan');
    });

    it('goes to the Dashboard and loads its data', async () => {
        screenStore.set({ screen: 'plan' });
        render(<Header screen="plan" className="plan-header" />);
        await userEvent.click(screen.getByRole('button', { name: 'Dashboard' }));
        expect(screenStore.get().screen).toBe('dashboard');
        await vi.waitFor(() => { expect(dashboardStore.get().data).not.toBeNull(); });
    });

    it('writes the whole header in Spanish when Spanish shows', () => {
        setLanguage('es');
        render(<Header screen="plan" className="plan-header" />);
        expect(screen.getByRole('button', { name: 'Panel' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Ajustes' })).toBeInTheDocument();
    });
});
