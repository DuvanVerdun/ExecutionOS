import { cancelScheduledNotificationAsync, getPermissionsAsync, requestPermissionsAsync, scheduleNotificationAsync } from 'expo-notifications';
import { cancelTargetAlert, scheduleTargetAlert } from './notification';

const permissions = jest.mocked(getPermissionsAsync);
const request = jest.mocked(requestPermissionsAsync);
const schedule = jest.mocked(scheduleNotificationAsync);
const cancel = jest.mocked(cancelScheduledNotificationAsync);

/** Answer a permission question. */
function answer(granted: boolean, canAskAgain = true): Awaited<ReturnType<typeof getPermissionsAsync>> {
    return { granted, canAskAgain } as Awaited<ReturnType<typeof getPermissionsAsync>>;
}

beforeEach(async () => {
    await cancelTargetAlert();
    jest.clearAllMocks();
    permissions.mockResolvedValue(answer(true));
    schedule.mockResolvedValue('alert-1');
});

describe('the alert of the target time', () => {
    it('is set for the seconds that are left', async () => {
        await scheduleTargetAlert('Write', 59.2);
        expect(schedule).toHaveBeenCalledWith(expect.objectContaining({ trigger: expect.objectContaining({ seconds: 60 }) }));
    });

    it('is not set when the target was already reached', async () => {
        await scheduleTargetAlert('Write', 0);
        expect(schedule).not.toHaveBeenCalled();
    });

    it('is not set without the permission, and does not ask again after a final no', async () => {
        permissions.mockResolvedValue(answer(false, false));
        await scheduleTargetAlert('Write', 60);
        expect(request).not.toHaveBeenCalled();
        expect(schedule).not.toHaveBeenCalled();
    });

    it('is cancelled once', async () => {
        await scheduleTargetAlert('Write', 60);
        await cancelTargetAlert();
        await cancelTargetAlert();
        expect(cancel).toHaveBeenCalledTimes(1);
        expect(cancel).toHaveBeenCalledWith('alert-1');
    });
});
