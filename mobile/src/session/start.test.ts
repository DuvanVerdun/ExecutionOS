import { placeWords } from './start';

const WIDTHS = new Map([['Write', 50], ['the', 30], ['report', 60]]);

describe('placeWords', () => {
    it('puts the center of each word after the words before it in its line', () => {
        const lines = [{ text: 'Write the ', x: 10, y: 0, height: 28 }, { text: 'report', x: 20, y: 28, height: 28 }];
        expect(placeWords('Write  the report', lines, WIDTHS, 6)).toEqual([
            { text: 'Write', x: 35, y: 14 }, { text: 'the', x: 81, y: 14 }, { text: 'report', x: 50, y: 42 }
        ]);
    });

    it('gives nothing when a word is broken in two lines', () => {
        const lines = [{ text: 'Write the rep', x: 0, y: 0, height: 28 }, { text: 'ort', x: 0, y: 28, height: 28 }];
        expect(placeWords('Write the report', lines, WIDTHS, 6)).toBeNull();
    });
});
