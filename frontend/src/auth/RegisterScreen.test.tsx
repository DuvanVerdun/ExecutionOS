import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RegisterScreen } from './RegisterScreen';

describe('the Register screen', () => {
    it('does not send a password that misses a requirement, and says what it needs', async () => {
        const onSignedIn = vi.fn(() => Promise.resolve());
        render(<RegisterScreen onSignedIn={onSignedIn} />);
        await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'Abcdefghijk1');
        await userEvent.click(screen.getByRole('button', { name: 'Register' }));
        expect(screen.getByLabelText('Password')).toBeInvalid();
        expect(screen.getByText('Add uppercase, lowercase, a number and a symbol.')).toBeInTheDocument();
        expect(onSignedIn).not.toHaveBeenCalled();
    });

    it('creates the account once every requirement is met', async () => {
        const onSignedIn = vi.fn(() => Promise.resolve());
        render(<RegisterScreen onSignedIn={onSignedIn} />);
        await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'Abcdefghijk1!');
        await userEvent.click(screen.getByRole('button', { name: 'Register' }));
        await vi.waitFor(() => { expect(onSignedIn).toHaveBeenCalledWith('register'); });
    });
});
