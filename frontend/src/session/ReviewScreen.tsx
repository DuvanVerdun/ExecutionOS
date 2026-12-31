import { useT } from '../i18n/i18n';
import { formatDurationHoursMinutesSeconds } from '../lib/durations';
import { useStore } from '../lib/store';
import { ProgressRing } from '../shared/ProgressRing';
import { Screen } from '../shared/Screen';
import { handleContinueWork, handleFinishWork, handleMissionChange } from './review';
import { ReviewMission } from './ReviewMission';
import { sessionStore } from './state';
import { reviewStore, type FinishLabel } from './ui-state';

/** Draw the card that reviews the session: its mission, the time worked, and the Continue and Finish buttons. */
function ReviewCard() {
    const t = useT();
    const { active: session, isFinishing, pendingSubmission } = useStore(sessionStore);
    const { saveMessage, finishLabel } = useStore(reviewStore);
    const isLocked = isFinishing || pendingSubmission !== null;
    const status = session.completionStatus === 'completed' ? t('review.completed') : t('review.partial');
    const finishTexts: Record<FinishLabel, string> = {
        'Finish': t('review.finish'),
        'Saving…': t('review.saving'),
        'Retrying…': t('review.retrying'),
        'Try again': t('review.tryAgain')
    };

    return (
        <div className="review-container">
            <div className="review-display-container">
                <ReviewMission mission={session.currentMission} disabled={isLocked} onChange={handleMissionChange} />
                <p id="review-target-time-display">{t('review.target', { time: formatDurationHoursMinutesSeconds(session.targetTimeSeconds) })}</p>
            </div>
            <div className="review-summary">
                <div className="review-progress-container">
                    <p id="review-completion-status-display">{status}</p>
                    <ProgressRing
                        id="review-progress-ring-container"
                        percentage={session.percentageCompleted}
                        beforeTargetColor="var(--color-cta)"
                        afterTargetColor="var(--color-reward)"
                    >
                        <div className="review-progress-ring-mask"></div>
                        <p id="review-completion-percentage-display">{`${session.percentageCompleted}%`}</p>
                    </ProgressRing>
                </div>
                <div className="review-time-container">
                    <p className="review-time-label">{t('review.focused')}</p>
                    <p id="review-actual-time-display">{formatDurationHoursMinutesSeconds(session.actualTimeSeconds)}</p>
                </div>
            </div>

            <div className="review-button-container">
                <button
                    id="review-continue-btn"
                    className={session.percentageCompleted >= 100 ? 'normal-button' : 'cta-button'}
                    disabled={isLocked}
                    onClick={handleContinueWork}
                >
                    {t('review.continue')}
                </button>
                <button
                    id="review-finish-btn"
                    className={session.percentageCompleted >= 100 ? 'reward-button is-glowing' : 'reward-button'}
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

/** Draw the Review screen: the wordmark and the review card, centered. */
export function ReviewScreen() {
    const { isFinishing } = useStore(sessionStore);

    return (
        <Screen name="review" className="wordmark-centered-layout review-screen" busy={isFinishing}>
            <h1 className="wordmark">ExecutionOS</h1>
            <div className="review-body">
                <ReviewCard />
            </div>
        </Screen>
    );
}
