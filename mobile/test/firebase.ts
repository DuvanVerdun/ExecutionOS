/** An in-memory stand-in for Firebase Auth and Firestore, so tests run with no project and no network. */

/** A failure with a Firebase error code. */
export class FakeFirebaseError extends Error {
    readonly code: string;

    constructor(code: string) {
        super(code);
        this.code = code;
    }
}

/** The part of a Firestore timestamp the app uses. */
export class Timestamp {
    private readonly date: Date;

    private constructor(date: Date) {
        this.date = date;
    }

    static fromDate(date: Date): Timestamp {
        return new Timestamp(date);
    }

    toDate(): Date {
        return new Date(this.date.getTime());
    }
}

interface Reference {
    path: string;
    id: string;
}

interface Listener {
    path: string;
    next: (snapshot: unknown) => void;
    error: (error: Error) => void;
}

interface FakeUser {
    uid: string;
    email: string;
}

type Data = Record<string, unknown>;

/** A write the app asked for. */
export interface Write {
    kind: 'set' | 'update' | 'delete';
    path: string;
    data?: Data;
}

const documents = new Map<string, Data>();
const accounts = new Map<string, { uid: string; password: string }>();
const listeners = new Set<Listener>();
const authListeners = new Set<(user: FakeUser | null) => void>();
let writeFailure: Error | null = null;
let readFailure: Error | null = null;
let authFailure: Error | null = null;
let currentUser: FakeUser | null = null;

/** Every write since the last reset, the failed ones too. */
export const writes: Write[] = [];

/** Change who is signed in and tell the listeners. */
function setCurrentUser(user: FakeUser | null): void {
    currentUser = user;
    for (const listener of authListeners) listener(user);
}

/** Send a listener the documents that are under its path. */
function notify(listener: Listener): void {
    if (!listeners.has(listener)) return;
    if (readFailure) {
        const error = readFailure;
        readFailure = null;
        listeners.delete(listener);
        listener.error(error);
        return;
    }
    const prefix = `${listener.path}/`;
    const docs = [...documents]
        .filter(/** Keep the documents of the collection. */ ([path]) => path.startsWith(prefix))
        .map(/** Draw one document. */ ([path, data]) => ({ id: path.slice(prefix.length), data: () => data }));
    listener.next({ docs, metadata: { fromCache: false } });
}

/** Apply a write, or fail it, and tell the listeners. */
function write(entry: Write, apply: () => void): Promise<void> {
    writes.push(entry);
    if (writeFailure) return Promise.reject(writeFailure);
    apply();
    for (const listener of listeners) notify(listener);
    return Promise.resolve();
}

/** The controls a test has over the fake. */
export const fakeFirebase = {
    reset(): void {
        documents.clear();
        accounts.clear();
        listeners.clear();
        writes.length = 0;
        writeFailure = null;
        readFailure = null;
        authFailure = null;
        currentUser = null;
    },
    /** Put a saved session in the database. */
    addSession(userId: string, id: string, session: { date: string; mission?: string; target?: number; actual?: number }): void {
        documents.set(`users/${userId}/sessions/${id}`, {
            date: Timestamp.fromDate(new Date(session.date)),
            mission: session.mission ?? 'Write',
            targetTimeSeconds: session.target ?? 600,
            actualTimeSeconds: session.actual ?? 600
        });
    },
    document(path: string): Data | undefined {
        return documents.get(path);
    },
    addAccount(email: string, password: string, uid: string): void {
        accounts.set(email, { uid, password });
    },
    signIn(uid: string, email = `${uid}@example.com`): void {
        setCurrentUser({ uid, email });
    },
    /** End the sign-in from outside the app, like a password change on another device. */
    expireSignIn(): void {
        setCurrentUser(null);
    },
    failWrites(error: Error | null): void {
        writeFailure = error;
    },
    /** Fail the next read, and only that one. */
    failNextRead(error: Error): void {
        readFailure = error;
    },
    failAuth(error: Error | null): void {
        authFailure = error;
    }
};

export const firestoreModule = {
    Timestamp,
    getFirestore: () => ({}),
    collection: (_database: unknown, path: string) => ({ path }),
    doc: (_database: unknown, path: string, id: string): Reference => ({ path: `${path}/${id}`, id }),
    query: (collection: { path: string }) => collection,
    orderBy: () => ({}),
    onSnapshot(target: { path: string }, _options: unknown, next: Listener['next'], error: Listener['error']): () => void {
        const listener: Listener = { path: target.path, next, error };
        listeners.add(listener);
        void Promise.resolve().then(() => { notify(listener); });
        return () => { listeners.delete(listener); };
    },
    setDoc: (reference: Reference, data: Data) => write({ kind: 'set', path: reference.path, data }, () => { documents.set(reference.path, data); }),
    updateDoc: (reference: Reference, data: Data) => write({ kind: 'update', path: reference.path, data }, () => {
        documents.set(reference.path, { ...documents.get(reference.path), ...data });
    }),
    deleteDoc: (reference: Reference) => write({ kind: 'delete', path: reference.path }, () => { documents.delete(reference.path); })
};

/** Fail the next auth call when the test asked for it. */
function checkAuthFailure(): void {
    if (authFailure) throw authFailure;
}

export const authModule = {
    initializeAuth: () => ({
        get currentUser() { return currentUser; }
    }),
    getReactNativePersistence: () => ({}),
    onAuthStateChanged(_auth: unknown, listener: (user: FakeUser | null) => void): () => void {
        authListeners.add(listener);
        return () => { authListeners.delete(listener); };
    },
    async signInWithEmailAndPassword(_auth: unknown, email: string, password: string) {
        await Promise.resolve();
        checkAuthFailure();
        const account = accounts.get(email);
        if (account?.password !== password) throw new FakeFirebaseError('auth/invalid-credential');
        setCurrentUser({ uid: account.uid, email });
        return { user: { uid: account.uid, email } };
    },
    async createUserWithEmailAndPassword(_auth: unknown, email: string, password: string) {
        await Promise.resolve();
        checkAuthFailure();
        if (accounts.has(email)) throw new FakeFirebaseError('auth/email-already-in-use');
        const uid = `user-${accounts.size + 1}`;
        accounts.set(email, { uid, password });
        setCurrentUser({ uid, email });
        return { user: { uid, email } };
    },
    async signOut() {
        await Promise.resolve();
        checkAuthFailure();
        setCurrentUser(null);
    },
    EmailAuthProvider: { credential: (email: string, password: string) => ({ email, password }) },
    async reauthenticateWithCredential(_user: unknown, credential: { email: string; password: string }) {
        await Promise.resolve();
        checkAuthFailure();
        if (accounts.get(credential.email)?.password !== credential.password) throw new FakeFirebaseError('auth/invalid-credential');
    },
    async updatePassword(user: FakeUser, password: string) {
        await Promise.resolve();
        accounts.set(user.email, { uid: user.uid, password });
    }
};
