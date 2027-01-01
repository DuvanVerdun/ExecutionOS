import { messageStore, showMessage } from './message';

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
});

describe('the floating message', () => {
    it('stays for four seconds, counted from the last one', () => {
        showMessage('First');
        jest.advanceTimersByTime(3000);
        showMessage('Second', { isSuccess: true });
        jest.advanceTimersByTime(3999);
        expect(messageStore.get()).toEqual({ text: 'Second', isSuccess: true });
        jest.advanceTimersByTime(1);
        expect(messageStore.get().text).toBe('');
    });
});
