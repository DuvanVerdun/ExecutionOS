import { describe, expect, it } from 'vitest';
import { at } from './arrays';
import { errorCode } from './errors';

describe('errorCode', () => {
    it('reads the code of a Firebase error', () => {
        expect(errorCode(Object.assign(new Error('nope'), { code: 'permission-denied' }))).toBe('permission-denied');
    });

    it.each([new Error('plain'), 'text', null, undefined])('has no code for %j', (value) => {
        expect(errorCode(value)).toBeUndefined();
    });
});

describe('at', () => {
    it('returns the item at an index', () => {
        expect(at(['a', 'b'], 1)).toBe('b');
    });

    it('throws when there is no item, instead of returning undefined', () => {
        expect(() => at(['a'], 3)).toThrow(RangeError);
    });
});
