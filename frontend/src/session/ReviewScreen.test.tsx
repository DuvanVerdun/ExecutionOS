import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReviewScreen } from './ReviewScreen';
import { sessionStore } from './state';

/** Return the element that has this selector, or fail the test. */
function find(selector: string): HTMLElement {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Missing element: ${selector}`);
    return element;
}

describe('the Review screen', () => {
    it('keeps the wordmark and the centered card, alone', () => {
        render(<ReviewScreen />);
        expect(find('.screen').classList).toContain('review-screen');
        expect(find('.wordmark')).toHaveTextContent('ExecutionOS');
        expect(find('.review-body .review-container #review-finish-btn')).toBeInstanceOf(HTMLButtonElement);
    });

    it('locks the mission and Continue while a submission waits for the server', () => {
        sessionStore.update({ pendingSubmission: { submissionId: 'p', date: 'd', mission: 'm', targetTimeSeconds: 1, actualTimeSeconds: 1 } });
        render(<ReviewScreen />);
        expect(find('#review-mission-input')).toBeDisabled();
        expect(find('#review-continue-btn')).toBeDisabled();
    });
});
