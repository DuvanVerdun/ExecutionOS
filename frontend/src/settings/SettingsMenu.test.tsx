import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { languageStore } from '../i18n/i18n';
import { ConfirmModal } from '../shared/ConfirmModal';
import { screenStore } from '../shared/navigation';
import { fakeFirebase } from '../test/firebase';
import { SettingsMenu } from './SettingsMenu';

/** Draw the settings button with the confirm modal beside it, and open the menu. */
async function openMenu(): Promise<void> {
    render(
        <>
            <SettingsMenu screen="plan" />
            <ConfirmModal />
        </>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
}

/** Fill the three password fields and send them. */
async function changePassword(current: string, next: string, confirmation: string): Promise<void> {
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
    await vi.waitFor(() => { expect(screen.queryByRole('button', { name: 'Logout' })).toBeNull(); });
    if (current) await userEvent.type(screen.getByLabelText('Current password'), current);
    await userEvent.type(screen.getByLabelText('New password'), next);
    await userEvent.type(screen.getByLabelText('Confirm password'), confirmation);
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
}

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
    screenStore.set({ screen: 'plan' });
    fakeFirebase.addAccount('ana@example.com', 'Old-password-1', 'u1');
    fakeFirebase.signIn('u1', 'ana@example.com');
});

describe('the settings menu', () => {
    it('opens with language, password and logout, and closes with Escape', async () => {
        await openMenu();
        expect(screen.getByRole('button', { name: 'Change password' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
        await userEvent.keyboard('{Escape}');
        await vi.waitFor(() => { expect(screen.queryByRole('button', { name: 'Logout' })).toBeNull(); });
    });

    it('changes the language', async () => {
        await openMenu();
        await userEvent.click(screen.getByRole('button', { name: 'ES' }));
        expect(languageStore.get().language).toBe('es');
    });

    it('signs out after the user confirms, and goes to Login', async () => {
        await openMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
        const dialog = await screen.findByRole('alertdialog');
        await userEvent.click(Array.from(dialog.querySelectorAll('button')).find(/** Find the button that confirms. */ (button) => button.id === 'confirm-accept-btn') ?? dialog);
        await vi.waitFor(() => { expect(screenStore.get().screen).toBe('login'); });
        expect(authStore.get().userId).toBeNull();
    });
});

describe('changing the password', () => {
    it('changes it when the current one is right', async () => {
        await openMenu();
        await changePassword('Old-password-1', 'New-password-2!', 'New-password-2!');
        expect(await screen.findByText('Password changed.')).toBeInTheDocument();
    });

    it('says the current password is wrong', async () => {
        await openMenu();
        await changePassword('nope', 'New-password-2!', 'New-password-2!');
        expect(await screen.findByText('The current password is not correct.')).toBeInTheDocument();
    });

    it('refuses new passwords that do not match', async () => {
        await openMenu();
        await changePassword('Old-password-1', 'New-password-2!', 'New-password-3!');
        expect(screen.getByText("The passwords don't match.")).toBeInTheDocument();
    });
});
