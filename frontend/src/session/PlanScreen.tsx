import { useRef, useState } from 'react';
import { Header } from '../header/Header';
import { useVisibleArea } from '../hooks/useVisibleArea';
import { useT } from '../i18n/i18n';
import { withCssVariables } from '../lib/css';
import { useStore } from '../lib/store';
import { Screen } from '../shared/Screen';
import { MissionCard } from './MissionCard';
import { startWork, validateMissionFields, type MissionValidationError } from './plan';
import { rememberPlan } from './start-transition';
import { planDraftStore } from './state';

/** Draw the Plan screen. On phones it fills the part of the window that the keyboard leaves, so the card stands on the keyboard. */
export function PlanScreen() {
    const t = useT();
    const draft = useStore(planDraftStore);
    const { mission, targetTime, isOwnTime, category } = draft;
    const [error, setError] = useState<MissionValidationError | null>(null);
    const { top, height, isKeyboardOpen } = useVisibleArea();
    const planRef = useRef<HTMLDivElement>(null);
    const missionInputRef = useRef<HTMLTextAreaElement>(null);
    const targetTimeInputRef = useRef<HTMLInputElement>(null);

    /** Validate the plan and start a timestamp-based work session. */
    function handleStartWork(): void {
        const validationError = validateMissionFields(mission, targetTime);
        setError(validationError);
        if (validationError) {
            (validationError.field === 'mission' ? missionInputRef : targetTimeInputRef).current?.focus();
            return;
        }
        if (planRef.current) rememberPlan(planRef.current, draft);
        startWork(mission, targetTime, category);
    }

    return (
        <Screen name="plan" className="plan-screen">
            <div
                ref={planRef}
                className={isKeyboardOpen ? 'plan-container has-keyboard' : 'plan-container'}
                style={withCssVariables({}, { '--visible-top': `${top}px`, '--visible-height': `${height}px` })}
            >
                <Header screen="plan" className="plan-header" />

                <section className="plan-content">
                    <h2 className="plan-heading">{t('mission.heading')}</h2>
                    <MissionCard
                        mission={mission}
                        targetTime={targetTime}
                        isOwnTime={isOwnTime}
                        category={category}
                        error={error}
                        missionInputRef={missionInputRef}
                        targetTimeInputRef={targetTimeInputRef}
                        onMissionChange={(value) => {
                            planDraftStore.update({ mission: value });
                            if (error?.field === 'mission') setError(null);
                        }}
                        onTargetTimeChange={(value, isOwn) => {
                            planDraftStore.update({ targetTime: value, isOwnTime: isOwn });
                            if (error?.field === 'targetTime') setError(null);
                        }}
                        onCategoryChange={(value) => { planDraftStore.update({ category: value }); }}
                        onStart={handleStartWork}
                    />
                </section>
            </div>
        </Screen>
    );
}
