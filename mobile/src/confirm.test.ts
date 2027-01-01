import { answerConfirm, confirmAction, confirmStore } from './confirm';

describe('asking the user to confirm', () => {
    it('gives the answer to the code that asked, and closes the window', async () => {
        const answer = confirmAction({ message: 'Sure?', confirmLabel: 'Yes' });
        answerConfirm(true);
        await expect(answer).resolves.toBe(true);
        expect(confirmStore.get().request).toBeNull();
    });

    it('cancels the question that a new one replaces', async () => {
        const first = confirmAction({ message: 'First?', confirmLabel: 'Yes' });
        void confirmAction({ message: 'Second?', confirmLabel: 'Yes' });
        await expect(first).resolves.toBe(false);
    });
});
