import {
    createUserWithEmailAndPassword,
    EmailAuthProvider,
    reauthenticateWithCredential,
    signInWithEmailAndPassword,
    signOut,
    updatePassword
} from 'firebase/auth';
import { auth } from '../firebase';

/** Create an account, sign it in, and return its id. */
export async function register(email: string, password: string): Promise<string> {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return user.uid;
}

/** Sign in with email and password, and return the id of the account. */
export async function login(email: string, password: string): Promise<string> {
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    return user.uid;
}

/** End the sign-in on this browser. */
export function logout(): Promise<void> {
    return signOut(auth);
}

/** Change the password of the signed-in account. The current one must be right. Other devices are signed out. */
export async function changePassword(current: string, next: string): Promise<void> {
    const user = auth.currentUser;
    if (!user?.email) throw new Error('Nobody is signed in');
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
    await updatePassword(user, next);
}
