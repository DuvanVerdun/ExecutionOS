import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReviewMission } from './ReviewMission';

/** Draw the mission, and return its field and what it reports. */
function setup(disabled = false) {
    const onChange = vi.fn<(value: string) => void>();
    render(<ReviewMission mission="Write" disabled={disabled} onChange={onChange} />);
    return { onChange, field: screen.getByRole('textbox', { name: 'Edit Mission' }) };
}

describe('the mission on Review', () => {
    it('starts the edit from the pencil', async () => {
        const { field } = setup();
        const pencil = document.querySelector('.review-mission-pencil');
        if (!pencil) throw new Error('Missing pencil');
        await userEvent.click(pencil);
        expect(field).toHaveFocus();
    });

    it('keeps the change with Enter, and adds no line', async () => {
        const { field, onChange } = setup();
        await userEvent.type(field, ' more{Enter}');
        expect(onChange.mock.calls).toEqual([['Write more']]);
        expect(field).not.toHaveFocus();
    });

    it('keeps the change when the user leaves the field', async () => {
        const { field, onChange } = setup();
        await userEvent.type(field, ' more');
        expect(onChange).not.toHaveBeenCalled();
        await userEvent.tab();
        expect(onChange.mock.calls).toEqual([['Write more']]);
    });

    it('drops the change with Escape', async () => {
        const { field, onChange } = setup();
        await userEvent.type(field, ' more{Escape}');
        expect(field).toHaveValue('Write');
        expect(field).not.toHaveFocus();
        expect(onChange).not.toHaveBeenCalled();
    });

    it('goes back to the mission it had when the new one is not accepted', async () => {
        const { field } = setup();
        await userEvent.clear(field);
        await userEvent.tab();
        expect(field).toHaveValue('Write');
    });

    it('cannot be edited while it is disabled', () => {
        expect(setup(true).field).toBeDisabled();
    });
});
