import { t } from '../i18n/i18n';

/** Convert an HH:MM duration to seconds. */
export function parseHHMMToSeconds(timeString: string): number {
    const [hours, minutes] = timeString.split(':');
    return parseInt(hours ?? '') * 3600 + parseInt(minutes ?? '') * 60;
}

/** Format elapsed seconds for the timer display. */
export function formatDuration(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours >= 1) return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    if (minutes >= 1) return `${minutes}:${String(seconds).padStart(2, '0')}`;
    return String(seconds);
}

/** Format a duration using hours and whole minutes. */
export function formatDurationHoursMinutes(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours >= 1) return `${hours}h ${minutes}${t('common.minutesShort')}`;
    return `${minutes}${t('common.minutesShort')}`;
}

/** Format a target time. Whole hours have no minutes: 1h, 1h 30m, 25m. */
export function formatTargetTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours >= 1 && minutes === 0) return `${hours}h`;
    return formatDurationHoursMinutes(totalSeconds);
}

/** Format a duration with unit labels and sub-minute seconds. */
export function formatDurationHoursMinutesSeconds(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    
    if (hours >= 1) {
        if (seconds >= 1) return `${hours}h ${minutes}${t('common.minutesShort')} ${seconds}s`;
        return `${hours}h ${minutes}${t('common.minutesShort')}`;
    }
    if (minutes >= 1) {
        if (seconds >= 1) return `${minutes}${t('common.minutesShort')} ${seconds}s`;
        return `${minutes}${t('common.minutesShort')}`;
    }
    return `${seconds} ${t('common.secondsLong')}`;
}

/** Format an average time. Averages under a minute show seconds. */
export function formatAverageTime(totalSeconds: number | null): string {
    if (totalSeconds === null) return '0m';
    if (totalSeconds < 60) return `${totalSeconds}s`;
    return formatDurationHoursMinutes(totalSeconds);
}
