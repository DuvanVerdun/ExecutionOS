/** The address of the backend. Set `EXPO_PUBLIC_BACKEND_URL` to use another backend while developing. */
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? 'https://executionos.onrender.com';

/** How long a request to the backend waits for an answer. */
export const REQUEST_TIMEOUT_MS = 20000;
