import type { Persistence, ReactNativeAsyncStorage } from 'firebase/auth';

declare module 'firebase/auth' {
    /** Keep the sign-in in the storage of the phone. Firebase ships it in its React Native build, but its types leave it out. */
    export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
