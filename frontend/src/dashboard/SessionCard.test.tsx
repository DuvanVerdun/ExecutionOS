import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../auth/state';
import { fakeFirebase, writes } from '../test/firebase';
import { ConfirmModal } from '../shared/ConfirmModal';
import { SessionMenu, SessionRow } from './SessionCard';

/** Draw a session menu, already open, with the confirm modal beside it. Return the functions it calls. */
function renderMenu() {
    const reload = vi.fn(() => Promise.resolve());
    const onMissionChanged = vi.fn();
    const onToggle = vi.fn();
    render(
        <>
            <SessionMenu sessionId="s5" mission="write tests" isOpen onToggle={onToggle} onMissionChanged={onMissionChanged} reload={reload} />
            <ConfirmModal />
        </>
    );
    return { reload, onMissionChanged, onToggle };
}

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    authStore.set({ userId: 'u1' });
});

describe('the details of a session', () => {
    const session = { targetTimeSeconds: 5400, actualTimeSeconds: 4478, percentageCompleted: 82.9 };

    it('shows its category, and says what each time is', () => {
        render(<SessionRow mission="Write" session={{ ...session, category: 'shallow' }} />);
        expect(screen.getByText('Shallow')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: '1h 14m focused, 1h 30m target' })).toHaveTextContent('1h 14m / 1h 30m');
    });

    it('shows only the times of a session without a category', () => {
        const { container } = render(<SessionRow mission="Write" session={session} />);
        expect(container.querySelector('.dashboard-session-details')).toHaveTextContent(/^1h 14m \/ 1h 30m$/);
    });
});

describe('deleting a session', () => {
    it('asks in the modal first, and sends nothing when the user cancels', async () => {
        const { reload } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Delete Session' }));
        expect(await screen.findByRole('alertdialog')).toHaveTextContent('Delete this session?');
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(writes).toEqual([]);
        expect(reload).not.toHaveBeenCalled();
    });

    it('deletes the session and reloads when the user confirms', async () => {
        const { reload } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Delete Session' }));
        const dialog = await screen.findByRole('alertdialog');
        const confirmButton = Array.from(dialog.querySelectorAll('button')).find(/** Find the button that confirms. */ (button) => button.id === 'confirm-accept-btn');
        if (!confirmButton) throw new Error('The confirm button is missing.');
        await userEvent.click(confirmButton);
        await vi.waitFor(() => { expect(reload).toHaveBeenCalledOnce(); });
        expect(writes).toEqual([{ kind: 'delete', path: 'users/u1/sessions/s5' }]);
    });
});

describe('editing the mission of a session', () => {
    it('opens a modal with the current mission, and closes the menu', async () => {
        const { onToggle } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        expect(await screen.findByRole('dialog', { name: 'Edit Mission' })).toBeInTheDocument();
        expect(screen.getByLabelText('Mission')).toHaveValue('write tests');
        expect(onToggle).toHaveBeenCalledOnce();
    });

    it('puts the focus in the mission box', async () => {
        renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        expect(await screen.findByLabelText('Mission')).toHaveFocus();
    });

    it('saves the new mission, shows it, and closes', async () => {
        const { onMissionChanged } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        const input = await screen.findByLabelText('Mission');
        await userEvent.clear(input);
        await userEvent.type(input, '  write better tests ');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await vi.waitFor(() => { expect(onMissionChanged).toHaveBeenCalledWith('write better tests'); });
        expect(writes).toEqual([{ kind: 'update', path: 'users/u1/sessions/s5', data: { mission: 'write better tests' } }]);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('sends nothing and closes when the mission did not change', async () => {
        const { onMissionChanged } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        await screen.findByRole('dialog');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(writes).toEqual([]);
        expect(onMissionChanged).not.toHaveBeenCalled();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('shows an error and sends nothing when the mission is empty', async () => {
        renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        await userEvent.clear(await screen.findByLabelText('Mission'));
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(screen.getByRole('alert')).toHaveTextContent('Enter your mission.');
        expect(screen.getByLabelText('Mission')).toHaveAttribute('aria-invalid', 'true');
        expect(writes).toEqual([]);
    });

    it('clears the error when the user types again', async () => {
        renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        const input = await screen.findByLabelText('Mission');
        await userEvent.clear(input);
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await userEvent.type(input, 'a');
        expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    });

    it.each(['the database refuses the mission', 'the database cannot be reached'])('keeps the modal open with an error when %s', async () => {
        fakeFirebase.failWrites(new Error('offline'));
        const { onMissionChanged } = renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        await userEvent.type(await screen.findByLabelText('Mission'), '!');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByText('Couldn’t save the mission. Try again.')).toBeInTheDocument();
        expect(onMissionChanged).not.toHaveBeenCalled();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('closes with Escape, and with the close button, without saving', async () => {
        renderMenu();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        await screen.findByRole('dialog');
        await userEvent.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Edit Mission' }));
        await userEvent.click(await screen.findByRole('button', { name: 'Close edit mission form' }));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(writes).toEqual([]);
    });
});
