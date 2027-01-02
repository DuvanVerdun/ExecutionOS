import { useT } from '../i18n/i18n';
import { formatDuration, formatTargetTime } from '../lib/durations';
import { useStore } from '../lib/store';
import { handlePauseResume, handleStopWork } from './focus';
import { PauseIcon, PlayIcon, StopIcon } from './FocusIcons';
import { SessionRing } from './SessionRing';
import { sessionStore } from './state';
import { focusStore } from './ui-state';

/** Draw the Focus side of the session screen: the ring with the mission and the running time, and the buttons that pause and stop. */
export function FocusLayer({ isShown }: { isShown: boolean }) {
    const t = useT();
    const session = useStore(sessionStore).active;
    const { pauseLabel } = useStore(focusStore);
    const exactPercentage = session.actualTimeSeconds / session.targetTimeSeconds * 100;

    return (
        <div className="session-layer focus-layer" inert={!isShown}>
            <div id="focus-timer-ring-container">
                <SessionRing percentage={exactPercentage} />

                <div className="focus-display-container">
                    <p id="focus-mission-display" data-shared="mission">{session.currentMission}</p>
                    <p id="focus-target-time-display" data-shared="target">{t('review.target', { time: formatTargetTime(session.targetTimeSeconds) })}</p>
                </div>

                <p id="focus-current-time-display"><span data-shared="time">{formatDuration(session.actualTimeSeconds)}</span></p>

                <div className="focus-button-container">
                    <button
                        id="focus-pause-btn"
                        className="normal-button"
                        aria-label={pauseLabel === 'Pause' ? t('focus.pause') : t('focus.resume')}
                        onClick={handlePauseResume}
                    >
                        {pauseLabel === 'Pause' ? <PauseIcon /> : <PlayIcon />}
                    </button>
                    <button id="focus-stop-btn" className="normal-button" aria-label={t('focus.stop')} onClick={handleStopWork}>
                        <StopIcon />
                    </button>
                </div>
            </div>
        </div>
    );
}
