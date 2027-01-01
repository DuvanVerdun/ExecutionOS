import { describe, expect, it } from 'vitest';
import { getAuthLayout } from './layout';

describe('getAuthLayout', () => {
    it('puts the flame above the title when there is room', () => {
        expect(getAuthLayout(800, 340, false)).toMatchObject({ flame: 'above', hasHeader: true });
    });

    it('moves the flame beside the title when the keyboard leaves little height', () => {
        expect(getAuthLayout(480, 276, true)).toMatchObject({ flame: 'beside', hasHeader: true });
    });

    it('hides the header when a tall keyboard leaves no room for it', () => {
        expect(getAuthLayout(390, 276, true)).toMatchObject({ flame: 'beside', hasHeader: false });
    });

    it('keeps the header on a short window without a keyboard, where the page scrolls', () => {
        expect(getAuthLayout(360, 340, false)).toMatchObject({ flame: 'beside', hasHeader: true });
    });
});
