import { describe, expect, it } from 'vitest';
import { getLoginProgress, getRegisterProgress } from './progress';

describe('the progress of the forms', () => {
    it('grows with each field of Login', () => {
        expect(getLoginProgress('', '')).toBe(0);
        expect(getLoginProgress('a@example.com', '')).toBe(0.5);
        expect(getLoginProgress('a@example.com', 'x')).toBe(1);
    });

    it('grows with each password requirement of Register', () => {
        expect(getRegisterProgress('a@example', '')).toBe(0);
        expect(getRegisterProgress('', 'Ab1')).toBeCloseTo(0.3);
        expect(getRegisterProgress('a@example.com', 'Abcdefghij1!')).toBe(1);
    });
});
