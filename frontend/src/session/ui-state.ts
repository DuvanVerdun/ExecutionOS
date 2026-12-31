import { createStore } from '../lib/store';

/** The label of the Focus pause button. It changes when the user pauses or resumes. */
export const focusStore = createStore<{ pauseLabel: 'Pause' | 'Resume' }>({ pauseLabel: 'Pause' });

/** What the Finish button is doing. The screen turns each value into text. */
export type FinishLabel = 'Finish' | 'Saving…' | 'Retrying…' | 'Try again';

interface ReviewState {
    /** The message under the Review buttons. */
    saveMessage: string;
    /** The state of the Finish button. */
    finishLabel: FinishLabel;
}

export const reviewStore = createStore<ReviewState>({
    saveMessage: '',
    finishLabel: 'Finish'
});
