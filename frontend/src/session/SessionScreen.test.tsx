import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ReviewDesign } from '../types/session';
import { SessionScreen } from './SessionScreen';
import { sessionStore, updateActiveSession } from './state';

/** Return the element that has this selector, or fail the test. */
function find(selector: string): HTMLElement {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Missing element: ${selector}`);
    return element;
}

beforeEach(() => {
    updateActiveSession({ currentMission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300, percentageCompleted: 50 });
});

describe('the session screen', () => {
    it.each([
        ['focus', '.focus-layer', '.review-layer'],
        ['review', '.review-layer', '.focus-layer']
    ] as const)('lets only the layer of %s be used', (phase, shown, hidden) => {
        render(<SessionScreen phase={phase} />);
        expect(find(shown)).not.toHaveAttribute('inert');
        expect(find(hidden)).toHaveAttribute('inert');
    });

    it.each(['ring', 'sheet'] satisfies ReviewDesign[])('shows what the session came to in the %s design', (reviewDesign) => {
        updateActiveSession({ reviewDesign });
        render(<SessionScreen phase="review" />);
        expect(find('.review-layer').classList).toContain(`is-${reviewDesign}`);
        expect(find('#review-mission-input')).toHaveValue('Write');
        expect(find('#review-actual-time-display')).toHaveTextContent('5m');
        expect(screen.getByText('50%')).toBeInTheDocument();
        expect(find('#review-finish-btn')).toBeEnabled();
    });

    it('locks the mission and Continue while a submission waits for the server', () => {
        sessionStore.update({ pendingSubmission: { submissionId: 'p', date: 'd', mission: 'm', targetTimeSeconds: 1, actualTimeSeconds: 1 } });
        render(<SessionScreen phase="review" />);
        expect(find('#review-mission-input')).toBeDisabled();
        expect(find('#review-continue-btn')).toBeDisabled();
    });
});
