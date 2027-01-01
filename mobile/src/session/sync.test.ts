import { fakeFirebase, FakeFirebaseError, writes } from '../../test/firebase';
import { setSignedIn } from '@/auth/state';
import { t } from '@/i18n/i18n';
import { messageStore } from '@/message';
import type { SessionSubmission } from '@/types/session';
import { sessionQueue } from './storage';
import { syncOfflineWork } from './sync';

/** Queue a session of the account that is signed in. */
function queue(submissionId: string): Promise<void> {
    const submission: SessionSubmission = { submissionId, date: '2026-11-09T12:00:00.000Z', mission: 'Write', targetTimeSeconds: 600, actualTimeSeconds: 300 };
    return sessionQueue.add('u1', submission);
}

beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    setSignedIn('u1');
});

afterEach(() => {
    jest.useRealTimers();
});

describe('sending the sessions that waited', () => {
    it('sends them all under their own IDs and empties the queue', async () => {
        await queue('a');
        await queue('b');
        await syncOfflineWork();
        expect(writes.map(/** Read the path of a write. */ (write) => write.path)).toEqual(['users/u1/sessions/a', 'users/u1/sessions/b']);
        expect(await sessionQueue.load('u1')).toEqual([]);
        expect(messageStore.get()).toEqual({ text: t('sync.done'), isSuccess: true });
    });

    it('says nothing when nothing waited', async () => {
        await syncOfflineWork();
        expect(writes).toEqual([]);
        expect(messageStore.get().text).toBe('');
    });

    it.each([
        [new Error('offline'), 'sync.waiting'],
        [new FakeFirebaseError('unauthenticated'), 'sync.signIn'],
        [new FakeFirebaseError('permission-denied'), 'sync.needsAttention']
    ] as const)('keeps the session and explains a failure of %s', async (failure, message) => {
        fakeFirebase.failWrites(failure);
        await queue('a');
        await syncOfflineWork();
        expect(await sessionQueue.load('u1')).toHaveLength(1);
        expect(messageStore.get().text).toBe(t(message));
    });
});
