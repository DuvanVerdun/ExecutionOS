import { Stack } from 'expo-router';

/** The screens of someone who is signed out. */
export default function AuthLayout() {
    return <Stack screenOptions={{ headerShown: false, animation: 'none' }} />;
}
