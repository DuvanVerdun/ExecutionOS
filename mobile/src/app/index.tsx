import { Redirect } from 'expo-router';
import { authStore } from '@/auth/state';
import { useStore } from '@/lib/store';

/** The first address of the app. It has no screen of its own: it sends the user to Plan when signed in, and to Login otherwise. */
export default function IndexScreen() {
    const { status } = useStore(authStore);
    return <Redirect href={status === 'signedIn' ? '/plan' : '/login'} />;
}
