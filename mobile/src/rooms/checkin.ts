import { Vibration } from 'react-native';
import { CHECKIN_VIBRATION_REPEAT_MS } from '@/config';
import { cancelCheckinAlerts, scheduleCheckinAlerts } from '@/session/notification';
import { roomSessionStore } from './room-session-state';

const VIBRATION_PATTERN = [0, 500, 250, 500];

let vibrationTimer: ReturnType<typeof setInterval> | null = null;

/** Vibrate the phone now, and again every few seconds, while the check-in waits for an answer. */
export function startCheckinVibration(): void {
    stopCheckinVibration();
    Vibration.vibrate(VIBRATION_PATTERN);
    vibrationTimer = setInterval(() => { Vibration.vibrate(VIBRATION_PATTERN); }, CHECKIN_VIBRATION_REPEAT_MS);
}

/** Stop vibrating. */
export function stopCheckinVibration(): void {
    clearInterval(vibrationTimer ?? undefined);
    vibrationTimer = null;
    Vibration.cancel();
}

/** Stop the alerts that were set for the check-in. */
export function cancelCheckinAlert(): void {
    void cancelCheckinAlerts();
}

/**
 * Set the alerts of the check-in that is due or waiting, so the phone calls the user even when the app is asleep.
 * Nothing is set when the session is paused or over.
 */
export function armCheckinAlert(): void {
    const { checkin, active, isPaused } = roomSessionStore.get();
    if (!active || isPaused || checkin.dueAtMs === null) return;
    void scheduleCheckinAlerts((checkin.dueAtMs - Date.now()) / 1000);
}
