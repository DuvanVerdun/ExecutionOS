import {
    AndroidImportance,
    cancelScheduledNotificationAsync,
    getPermissionsAsync,
    requestPermissionsAsync,
    scheduleNotificationAsync,
    SchedulableTriggerInputTypes,
    setNotificationChannelAsync,
    setNotificationHandler
} from 'expo-notifications';
import { t } from '@/i18n/i18n';

const CHANNEL_ID = 'target-reached';

let scheduledId: string | null = null;

/** Show the alert of the target time even when the app is open, and make the channel it uses on Android. */
export async function configureNotifications(): Promise<void> {
    setNotificationHandler({
        handleNotification: () => Promise.resolve({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false
        })
    });
    try {
        await setNotificationChannelAsync(CHANNEL_ID, {
            name: t('notification.channel'),
            importance: AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250]
        });
    } catch (error) {
        console.error('Could not set up the target alert channel:', error);
    }
}

/** Ask for the permission to show alerts, unless the user already answered. Return whether alerts are allowed. */
async function areAlertsAllowed(): Promise<boolean> {
    const current = await getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    return (await requestPermissionsAsync()).granted;
}

/** Stop the alert that was set for the target time. */
export async function cancelTargetAlert(): Promise<void> {
    if (scheduledId === null) return;
    const id = scheduledId;
    scheduledId = null;
    try {
        await cancelScheduledNotificationAsync(id);
    } catch (error) {
        console.error('Could not cancel the target alert:', error);
    }
}

/**
 * Set an alert for the moment the running session reaches its target time.
 * The phone itself shows it, so it comes even when the screen is locked and the app is asleep.
 */
export async function scheduleTargetAlert(mission: string, secondsLeft: number): Promise<void> {
    await cancelTargetAlert();
    if (secondsLeft <= 0) return;
    try {
        if (!await areAlertsAllowed()) return;
        scheduledId = await scheduleNotificationAsync({
            content: { title: mission, body: t('notification.targetReached') },
            trigger: { type: SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.ceil(secondsLeft), channelId: CHANNEL_ID }
        });
    } catch (error) {
        console.error('Could not set the target alert:', error);
    }
}
