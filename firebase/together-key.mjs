/**
 * Give a person the key that lets Together read when their sessions ended and how long they were.
 * The key signs in an account that the security rules allow to read those sessions and nothing else.
 * Running it again replaces the key, and the old one stops working.
 *
 *     node together-key.mjs <email> <service-account-key.json>
 */
import { randomBytes } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { startAdmin } from './admin.mjs';

const [email, keyPath] = process.argv.slice(2);
if (!email) throw new Error('Give the email of the account');

startAdmin(keyPath);
const auth = getAuth();
const { uid } = await auth.getUserByEmail(email);
const profile = await getFirestore().doc(`users/${uid}`).get();

const reader = `reader-${uid}`;
const password = `Aa1!${randomBytes(24).toString('base64url')}`;
const account = { email: `${reader}@executionos.invalid`, password, displayName: profile.get('username') ?? 'ExecutionOS' };

try {
    await auth.updateUser(reader, account);
} catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    await auth.createUser({ uid: reader, ...account });
}
await auth.setCustomUserClaims(reader, { readsSessionsOf: uid });

console.log(`Paste this key in Together:\n\n${uid}.${password}\n`);
