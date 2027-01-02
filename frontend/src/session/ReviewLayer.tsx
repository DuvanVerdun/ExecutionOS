import { useT } from '../i18n/i18n';
import { withCssVariables } from '../lib/css';
import { formatDurationHoursMinutesSeconds, formatTargetTime } from '../lib/durations';
import { useStore } from '../lib/store';
import { handleContinueWork, handleFinishWork, handleMissionChange } from './review';
import { ReviewMission } from './ReviewMission';
import { SessionRing } from './SessionRing';
import { sessionStore } from './state';
import { reviewStore, type FinishLabel } from './ui-state';

/** Draw the mission, which can be edited, and the target of the session. */
function ReviewHeader() {
    const t = useT();
    const { active: session, isFinishing, pendingSubmission } = useStore(sessionStore);

    return (
        <div className="review-header">
            <ReviewMission mission={session.currentMission} disabled={isFinishing || pendingSubmission !== null} onChange={handleMissionChange} />
            <p id="review-target-time-display" data-shared="target">{t('review.target', { time: formatTargetTime(session.targetTimeSeconds) })}</p>
        </div>
    );
}

/** Draw the time worked and its label. The size of the text follows its length, so a long time stays on one line. */
function ReviewTime() {
    const t = useT();
    const time = formatDurationHoursMinutesSeconds(useStore(sessionStore).active.actualTimeSeconds);

    return (
        <div className="review-time">
            <p id="review-actual-time-display" data-shared="time" style={withCssVariables({}, { '--characters': String(time.length) })}>{time}</p>
            <p className="review-label review-enters">{t('review.focused')}</p>
        </div>
    );
}

/** Draw how much of the target was reached. The number counts up on the screen, and screen readers get it whole. */
function ReviewCompletion() {
    const t = useT();
    const { percentageCompleted, completionStatus } = useStore(sessionStore).active;

    return (
        <div className="review-completion review-enters">
            <p id="review-completion-percentage-display" style={withCssVariables({}, { '--reached-percentage': String(percentageCompleted) })}>
                <span className="review-exact-percentage">{`${percentageCompleted}%`}</span>
            </p>
            <p className="review-label">{completionStatus === 'completed' ? t('review.completed') : t('review.partial')}</p>
        </div>
    );
}

/** Draw the buttons that continue the session or finish it, and the problem of a save that failed. The button that moves the session forward is filled. */
function ReviewActions() {
    const t = useT();
    const { active: session, isFinishing, pendingSubmission } = useStore(sessionStore);
    const { saveMessage, finishLabel } = useStore(reviewStore);
    const isTargetReached = session.percentageCompleted >= 100;
    const finishTexts: Record<FinishLabel, string> = {
        'Finish': t('review.finish'),
        'Saving…': t('review.saving'),
        'Retrying…': t('review.retrying'),
        'Try again': t('review.tryAgain')
    };

    return (
        <div className="review-actions">
            <div className={isTargetReached ? 'review-button-container is-target-reached' : 'review-button-container'}>
                <button
                    id="review-continue-btn"
                    className={isTargetReached ? 'normal-button review-enters' : 'cta-button review-enters'}
                    disabled={isFinishing || pendingSubmission !== null}
                    onClick={handleContinueWork}
                >
                    {t('review.continue')}
                </button>
                <button
                    id="review-finish-btn"
                    className={isTargetReached ? 'reward-button is-glowing review-enters' : 'reward-button review-enters'}
                    disabled={isFinishing}
                    onClick={() => { void handleFinishWork(); }}
                >
                    {finishTexts[finishLabel]}
                </button>
            </div>
            <p id="review-save-message" className="session-save-message" role="status" aria-live="polite">{saveMessage}</p>
        </div>
    );
}

/** Draw the review where the ring of Focus keeps the time inside. On desktop, a card opens around it. */
function RingReview() {
    return (
        <>
            <h1 className="wordmark review-enters">ExecutionOS</h1>
            <div className="review-card">
                <div className="review-panel" />
                <ReviewHeader />
                <div className="review-ring">
                    <SessionRing percentage={useStore(sessionStore).active.percentageCompleted} isReviewed />
                    <ReviewTime />
                </div>
                <ReviewCompletion />
                <ReviewActions />
            </div>
        </>
    );
}

/** Draw the review where a sheet comes over the timer and takes what the ring had inside. The ring gets bold, and holds a check when the target was reached. */
function SheetReview() {
    const { percentageCompleted } = useStore(sessionStore).active;

    return (
        <>
            <div className="review-stage">
                <div className={percentageCompleted >= 100 ? 'review-ring' : 'review-ring is-partial'}>
                    <SessionRing percentage={percentageCompleted} isReviewed isBold />
                    {percentageCompleted >= 100 && (
                        <svg className="review-check" viewBox="0 0 100 100" aria-hidden="true">
                            <path d="M31 51 L45 65 L70 37" pathLength={100} />
                        </svg>
                    )}
                </div>
            </div>
            <div className="review-sheet">
                <div className="review-panel" />
                <ReviewHeader />
                <div className="review-tiles">
                    <div className="review-tile"><ReviewCompletion /></div>
                    <div className="review-tile"><ReviewTime /></div>
                </div>
                <ReviewActions />
            </div>
        </>
    );
}

/** Draw the Review side of the session screen, in the design that the session got when it started. */
export function ReviewLayer({ isShown }: { isShown: boolean }) {
    const { reviewDesign } = useStore(sessionStore).active;

    return (
        <div className={`session-layer review-layer is-${reviewDesign}`} inert={!isShown}>
            {reviewDesign === 'ring' ? <RingReview /> : <SheetReview />}
        </div>
    );
}
