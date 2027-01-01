import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ConfirmModal } from '@/components/ConfirmModal';
import { confirmAction } from '@/confirm';

describe('the confirm window', () => {
    it.each([
        ['Delete', true],
        ['Cancel', false]
    ])('answers %s with %s', async (button, expected) => {
        await render(<ConfirmModal />);
        let answer: Promise<boolean> | undefined;
        await act(() => { answer = confirmAction({ message: 'Delete this session?', confirmLabel: 'Delete' }); });
        await fireEvent.press(screen.getByRole('button', { name: button }));
        await expect(answer).resolves.toBe(expected);
    });
});
