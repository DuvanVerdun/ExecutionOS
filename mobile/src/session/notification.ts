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

const CHECKIN_CHANNEL_ID = 'checkin';

/** The alerts that are set for a check-in. */
let checkinAlertIds: string[] = [];

/** How long after a check-in is due the second alert comes. */
const CHECKIN_REMINDER_SECONDS = 150;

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
        await setNotificationChannelAsync(CHECKIN_CHANNEL_ID, {
            name: t('notification.checkinChannel'),
            importance: AndroidImportance.MAX,
            vibrationPattern: [0, 500, 250, 500]
        });
    } catch (error) {
        console.error('Could not set up the alert channels:', error);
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

/** Stop the alerts that were set for a check-in. */
export async function cancelCheckinAlerts(): Promise<void> {
    const ids = checkinAlertIds;
    checkinAlertIds = [];
    try {
        await Promise.all(ids.map(/** Cancel one alert. */ (id) => cancelScheduledNotificationAsync(id)));
    } catch (error) {
        console.error('Could not cancel the check-in alerts:', error);
    }
}

/**
 * Set alerts for a check-in that is due in some seconds: one when it is due, and one a little later, while the time to answer lasts.
 * The phone itself shows them, so they come even when the screen is locked and the app is asleep.
 */
export async function scheduleCheckinAlerts(secondsUntilDue: number): Promise<void> {
    await cancelCheckinAlerts();
    try {
        if (!await areAlertsAllowed()) return;
        const delays = [Math.max(1, Math.ceil(secondsUntilDue)), Math.max(1, Math.ceil(secondsUntilDue)) + CHECKIN_REMINDER_SECONDS];
        checkinAlertIds = await Promise.all(delays.map(/** Set one alert. */ (seconds) => scheduleNotificationAsync({
            content: { title: t('checkin.title'), body: t('checkin.confirm') },
            trigger: { type: SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: CHECKIN_CHANNEL_ID }
        })));
    } catch (error) {
        console.error('Could not set the check-in alerts:', error);
    }
}
