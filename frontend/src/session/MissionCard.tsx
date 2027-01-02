import type { KeyboardEvent, RefObject } from 'react';
import { useT } from '../i18n/i18n';
import type { SessionCategory } from '../types/session';
import { CategoryPicker } from './CategoryPicker';
import type { MissionValidationError } from './plan';
import { TimePicker } from './TimePicker';

interface MissionCardProps {
    mission: string;
    targetTime: string;
    isOwnTime: boolean;
    category: SessionCategory;
    error: MissionValidationError | null;
    missionInputRef: RefObject<HTMLTextAreaElement | null>;
    targetTimeInputRef: RefObject<HTMLInputElement | null>;
    onMissionChange: (value: string) => void;
    onTargetTimeChange: (value: string, isOwnTime: boolean) => void;
    onCategoryChange: (category: SessionCategory) => void;
    onStart: () => void;
}

/** Draw the mission card, which looks like the box of a chat: the mission, its time and its category, and the button that starts. Enter starts too. */
export function MissionCard({
    mission, targetTime, isOwnTime, category, error, missionInputRef, targetTimeInputRef,
    onMissionChange, onTargetTimeChange, onCategoryChange, onStart
}: MissionCardProps) {
    const t = useT();
    const missionError = error?.field === 'mission' ? error.message : '';
    const timeError = error?.field === 'targetTime' ? error.message : '';

    /** Start on Enter. The Enter that ends a composed character does not count. */
    function handleKeyDown(event: KeyboardEvent): void {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        onStart();
    }

    return (
        <section className={mission.trim() ? 'plan-card is-ready' : 'plan-card'}>
            <div className="plan-mission">
                <textarea
                    ref={missionInputRef}
                    id="plan-mission-input"
                    className="plan-mission-text"
                    rows={2}
                    maxLength={50}
                    enterKeyHint="go"
                    placeholder={missionError ? '' : t('mission.label')}
                    aria-label={t('mission.label')}
                    aria-describedby="plan-mission-error"
                    aria-invalid={missionError ? true : undefined}
                    value={mission}
                    onChange={(event) => { onMissionChange(event.target.value.replace(/\s*\n\s*/g, ' ')); }}
                    onKeyDown={handleKeyDown}
                />
                <p id="plan-mission-error" className="plan-mission-error" role="alert">{missionError}</p>
            </div>
            <div className="plan-controls">
                <TimePicker
                    targetTime={targetTime}
                    isOwnTime={isOwnTime}
                    isInvalid={timeError !== ''}
                    inputRef={targetTimeInputRef}
                    onChange={onTargetTimeChange}
                    onKeyDown={handleKeyDown}
                />
                <p id="plan-time-error" className="plan-time-error" role="alert">{timeError}</p>
                <CategoryPicker category={category} onChange={onCategoryChange} />
                <button type="button" className="plan-start" onClick={onStart}>{t('mission.start')}</button>
            </div>
        </section>
    );
}
