import { collection, onSnapshot, orderBy, query, type DocumentData, type Timestamp } from 'firebase/firestore';
import { REQUEST_TIMEOUT_MS } from '../config';
import { database } from '../firebase';
import type { SessionCategory, SessionRecord } from '../types/session';

/** The live copy of one account's sessions. */
interface Records {
    userId: string;
    /** The sessions as of the last change, newest first. */
    latest: SessionRecord[];
    /** Settles when the server has sent the sessions for the first time. */
    ready: Promise<void>;
    stop: () => void;
}

let records: Records | null = null;

/** Return the path of the sessions of an account. */
export function sessionsPath(userId: string): string {
    return `users/${userId}/sessions`;
}

/** Read a session document. Only this app and its import write them, and the database rules check their shape. */
function toRecord(id: string, data: DocumentData): SessionRecord {
    return {
        id,
        date: (data['date'] as Timestamp).toDate(),
        mission: data['mission'] as string,
        category: data['category'] as SessionCategory | undefined,
        targetTimeSeconds: data['targetTimeSeconds'] as number,
        actualTimeSeconds: data['actualTimeSeconds'] as number
    };
}

/** Start listening to the sessions of an account. After the first answer, only changes are read from the server. */
function listen(userId: string): Records {
    let resolve: () => void = () => undefined;
    let reject: (error: Error) => void = () => undefined;
    const ready = new Promise<void>(/** Keep the way to settle the first answer. */ (onReady, onFailed) => {
        resolve = onReady;
        reject = onFailed;
    });
    const next: Records = { userId, latest: [], ready, stop: () => undefined };

    /** Forget this listener, so the next read starts again. */
    function fail(error: Error): void {
        clearTimeout(timer);
        next.stop();
        if (records === next) records = null;
        reject(error);
    }

    const timer = setTimeout(() => { fail(new Error('The server did not answer in time')); }, REQUEST_TIMEOUT_MS);
    next.stop = onSnapshot(
        query(collection(database, sessionsPath(userId)), orderBy('date', 'desc')),
        { includeMetadataChanges: true },
        /** Keep the newest copy. A copy from the server answers the first read. */
        (snapshot) => {
            next.latest = snapshot.docs.map(/** Read one session. */ (document) => toRecord(document.id, document.data()));
            if (snapshot.metadata.fromCache) return;
            clearTimeout(timer);
            resolve();
        },
        fail
    );
    return next;
}

/** Return every session of an account, newest first, including changes made here that the server does not have yet. */
export async function loadSessionRecords(userId: string): Promise<readonly SessionRecord[]> {
    if (records?.userId !== userId) {
        stopSessionRecords();
        records = listen(userId);
    }
    const current = records;
    await current.ready;
    return current.latest;
}

/** Stop listening and forget the sessions, when the user signs out. */
export function stopSessionRecords(): void {
    records?.stop();
    records = null;
}
