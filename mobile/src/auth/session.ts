import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/firebase';
import { logout } from './api';
import { setSignedIn, setSignedOut } from './state';

/** Follow the sign-in of the phone: the one that was kept when the app opens, and every change after it. */
export function watchSignIn(): () => void {
    return onAuthStateChanged(auth, /** Keep who is signed in. */ (user) => {
        if (user) setSignedIn(user.uid);
        else setSignedOut();
    });
}

/** End the sign-in on this phone. Return false when it could not be ended. */
export async function signOut(): Promise<boolean> {
    try {
        await logout();
        return true;
    } catch (error) {
        console.error('Could not sign out:', error);
        return false;
    }
}
