import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { authStore } from '@/auth/state';
import { joinPendingRoom, setPendingJoin } from '@/rooms/join';

/** Take the token of a room link, and send the user on: to the screens of their account. */
export default function JoinScreen() {
    const { token } = useLocalSearchParams<{ token: string }>();

    useEffect(() => {
        setPendingJoin(token);
        if (authStore.get().status === 'signedIn') void joinPendingRoom();
    }, [token]);

    return <Redirect href="/plan" />;
}
