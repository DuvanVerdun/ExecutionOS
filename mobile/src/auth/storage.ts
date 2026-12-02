import * as SecureStore from 'expo-secure-store';

const REFRESH_TOKEN_KEY = 'executionos_refresh_token';

/** Return the refresh token kept on this phone, or null when there is none. */
export function loadRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

/** Keep the refresh token in the secure storage of the phone, which encrypts it. */
export function saveRefreshToken(token: string): Promise<void> {
    return SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

/** Forget the refresh token. */
export function clearRefreshToken(): Promise<void> {
    return SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
