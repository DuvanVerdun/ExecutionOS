import { describe, expect, it, vi } from 'vitest';
import { clearLastScreen, loadLastScreen, saveLastScreen } from './last-screen';

describe('the last screen', () => {
    it('is empty when nothing was saved', () => {
        expect(loadLastScreen('u1')).toBeNull();
    });

    it.each(['plan', 'dashboard'] as const)('comes back as it was saved: %s', (screen) => {
        saveLastScreen('u1', screen);
        expect(loadLastScreen('u1')).toBe(screen);
    });

    it('keeps only the latest screen', () => {
        saveLastScreen('u1', 'dashboard');
        saveLastScreen('u1', 'plan');
        expect(loadLastScreen('u1')).toBe('plan');
    });

    it('is not given to another account', () => {
        saveLastScreen('u1', 'dashboard');
        expect(loadLastScreen('u2')).toBeNull();
    });

    it('is forgotten when cleared', () => {
        saveLastScreen('u1', 'dashboard');
        clearLastScreen();
        expect(loadLastScreen('u1')).toBeNull();
    });

    it.each([
        ['text that is not JSON', 'not json'],
        ['a screen that does not exist', '{"userId":"u1","screen":"rooms"}'],
        ['a screen without a header', '{"userId":"u1","screen":"focus"}'],
        ['a value that is not an object', '5']
    ])('is ignored when the saved value is %s', (_description, saved) => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        sessionStorage.setItem('executionOS_lastScreen', saved);
        expect(loadLastScreen('u1')).toBeNull();
    });
});
