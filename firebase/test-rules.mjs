/**
 * Check the deployed security rules against the real project, with temporary accounts that it creates and removes.
 * It touches nothing but what belongs to those accounts.
 *
 *     node test-rules.mjs <service-account-key.json>
 */
import { randomUUID } from 'node:crypto';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore, Timestamp as AdminTimestamp } from 'firebase-admin/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, getDocs, getFirestore, setDoc, terminate, Timestamp, updateDoc } from 'firebase/firestore';
import { PROJECT_ID, startAdmin } from './admin.mjs';

const PREFIX = 'rules-test-';

startAdmin(process.argv[2]);
const admin = getAdminAuth();
const adminDatabase = getAdminFirestore();

const app = initializeApp({ apiKey: 'AIzaSyApxtoJ_BPDepMBSRmclkYbuBUqcF9SNaQ', authDomain: `${PROJECT_ID}.firebaseapp.com`, projectId: PROJECT_ID });
const auth = getAuth(app);
const database = getFirestore(app);

const password = `Aa1!${randomUUID()}`;
const accounts = [`${PREFIX}${randomUUID()}`, `${PREFIX}${randomUUID()}`];
const [mine, theirs] = accounts;
const reader = `${PREFIX}${randomUUID()}`;
const session = { date: Timestamp.now(), mission: 'Rules', targetTimeSeconds: 600, actualTimeSeconds: 300 };
let failures = 0;

/** Check that an operation is allowed or refused. */
async function expect(outcome, name, operation) {
    let actual = 'allowed';
    try {
        await operation();
    } catch (error) {
        actual = error.code === 'permission-denied' ? 'refused' : `failed with ${error.code}`;
    }
    if (actual !== outcome) failures += 1;
    console.log(`${actual === outcome ? 'ok  ' : 'FAIL'} ${name}: ${actual}`);
}

/** Remove one temporary account and everything under it. */
async function remove(uid) {
    if (!uid.startsWith(PREFIX)) throw new Error('Refusing to remove an account that is not a test account');
    await adminDatabase.recursiveDelete(adminDatabase.doc(`users/${uid}`));
    await admin.deleteUser(uid).catch((error) => {
        if (error.code !== 'auth/user-not-found') throw error;
    });
}

try {
    for (const uid of accounts) {
        await admin.createUser({ uid, email: `${uid}@example.com`, password });
        await adminDatabase.doc(`users/${uid}/sessions/seed`).create({ ...session, date: AdminTimestamp.now() });
    }
    await admin.createUser({ uid: reader, email: `${reader}@example.com`, password });
    await admin.setCustomUserClaims(reader, { readsSessionsOf: mine });
    const own = (id) => doc(database, 'users', mine, 'sessions', id);
    const other = (id) => doc(database, 'users', theirs, 'sessions', id);

    await expect('refused', 'signed out reads sessions', () => getDocs(collection(database, 'users', mine, 'sessions')));
    await signInWithEmailAndPassword(auth, `${mine}@example.com`, password);

    await expect('allowed', 'reads own sessions', () => getDocs(collection(database, 'users', mine, 'sessions')));
    await expect('refused', 'reads the sessions of another', () => getDocs(collection(database, 'users', theirs, 'sessions')));
    await expect('refused', 'reads the document of another', () => getDoc(doc(database, 'users', theirs)));
    await expect('refused', 'lists the users', () => getDocs(collection(database, 'users')));
    await expect('refused', 'writes a user document', () => setDoc(doc(database, 'users', mine), { email: 'x@example.com' }));
    await expect('allowed', 'creates a session', () => setDoc(own('new'), session));
    await expect('allowed', 'creates a shallow session', () => setDoc(own('shallow'), { ...session, category: 'shallow' }));
    await expect('allowed', 'creates a deep session', () => setDoc(own('deep'), { ...session, category: 'deep' }));
    await expect('refused', 'creates a session with an unknown category', () => setDoc(own('unknown'), { ...session, category: 'other' }));
    await expect('allowed', 'sends the same session again', () => setDoc(own('new'), session));
    await expect('refused', 'creates a session of another', () => setDoc(other('new'), session));
    await expect('refused', 'creates a session with an extra field', () => setDoc(own('extra'), { ...session, extra: 1 }));
    await expect('refused', 'creates a session without a mission', () => setDoc(own('empty'), { ...session, mission: '' }));
    await expect('refused', 'creates a session with a target of zero', () => setDoc(own('zero'), { ...session, targetTimeSeconds: 0 }));
    await expect('refused', 'creates a session with negative time', () => setDoc(own('negative'), { ...session, actualTimeSeconds: -1 }));
    await expect('refused', 'creates a session with a text date', () => setDoc(own('text'), { ...session, date: '2026-01-01' }));
    await expect('allowed', 'changes the mission', () => updateDoc(own('seed'), { mission: 'Changed' }));
    await expect('refused', 'changes the time worked', () => updateDoc(own('seed'), { actualTimeSeconds: 9999 }));
    await expect('refused', 'changes the category', () => updateDoc(own('deep'), { category: 'shallow' }));
    await expect('refused', 'changes the mission of another', () => updateDoc(other('seed'), { mission: 'Changed' }));
    await expect('refused', 'deletes the session of another', () => deleteDoc(other('seed')));
    await expect('allowed', 'deletes own session', () => deleteDoc(own('seed')));

    await signOut(auth);
    await signInWithEmailAndPassword(auth, `${reader}@example.com`, password);

    await expect('allowed', 'a reader reads the sessions it was given', () => getDocs(collection(database, 'users', mine, 'sessions')));
    await expect('refused', 'a reader reads other sessions', () => getDocs(collection(database, 'users', theirs, 'sessions')));
    await expect('refused', 'a reader reads the user document', () => getDoc(doc(database, 'users', mine)));
    await expect('refused', 'a reader creates a session', () => setDoc(own('reader'), session));
    await expect('refused', 'a reader changes a mission', () => updateDoc(own('new'), { mission: 'Read' }));
    await expect('refused', 'a reader deletes a session', () => deleteDoc(own('new')));
} finally {
    await signOut(auth);
    await terminate(database);
    for (const uid of [...accounts, reader]) await remove(uid);
}

console.log(failures === 0 ? 'All rules behave as expected.' : `${failures} rules did not behave as expected.`);
process.exit(failures === 0 ? 0 : 1);
