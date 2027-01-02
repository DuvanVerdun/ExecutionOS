import { t } from '@/i18n/i18n';
import { parseHHMMToSeconds } from '@/lib/durations';
import type { SessionCategory } from '@/types/session';
import { updateActiveSession } from './state';
import { takeNextReviewDesign } from './storage';
import { startTimer } from './timer';

/** The focus times that Plan offers as buttons, as HH:MM. */
export const TIME_PRESETS = ['01:00', '01:30', '02:00', '03:00'] as const;

/** The first problem found in a mission card, and the field it belongs to. */
export interface MissionValidationError {
    field: 'mission' | 'targetTime';
    message: string;
}

/** Return the problem of a mission, or an empty string when the mission is valid. */
export function getMissionError(mission: string): string {
    if (!mission.trim()) return t('mission.required');
    if (mission.length > 50) return t('mission.tooLong');
    return '';
}

/** Return a mission or duration validation error, or an empty string. */
function validatePlan(mission: string, targetTime: string): string {
    const missionError = getMissionError(mission);
    if (missionError) return missionError;
    if (!targetTime || !/^\d{2}:\d{2}$/.test(targetTime)) {
        return t('mission.timeFormat');
    }
    const [hours = 0, minutes = 0] = targetTime.split(':').map(Number);
    if (minutes > 59) return t('mission.minutesRange');
    if (hours === 0 && minutes === 0) return t('mission.timeZero');
    return '';
}

/** Validate a mission card's fields. Return the first error, or null when they are valid. */
export function validateMissionFields(mission: string, targetTime: string): MissionValidationError | null {
    const message = validatePlan(mission, targetTime);
    if (!message) return null;
    return { field: getMissionError(mission) ? 'mission' : 'targetTime', message };
}

/** Start a timestamp-based work session from a valid plan. It gets the Review design that the last session did not have. */
export function startWork(mission: string, targetTime: string, category: SessionCategory): void {
    updateActiveSession({
        currentMission: mission,
        category,
        targetTimeSeconds: parseHHMMToSeconds(targetTime),
        startTimestamp: new Date().toISOString()
    });
    startTimer();
    void takeNextReviewDesign().then((reviewDesign) => { updateActiveSession({ reviewDesign }); });
}
