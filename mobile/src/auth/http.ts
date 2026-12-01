import { BACKEND_URL, REQUEST_TIMEOUT_MS } from '@/config';
import { StatusError } from '@/lib/errors';
import type { Credentials, RequestOptions } from '@/types/api';
import { authStore, setSignedIn, setSignedOut } from './state';
import { clearRefreshToken, loadRefreshToken, saveRefreshToken } from './storage';

/** The JSON a route sends: its own fields when it worked, an error when it did not. */
type ApiBody<T> = (T & { success: true }) | { success: false; error?: string };

const REFRESH_COOKIE_PATTERN = /refresh_token=([^;,\s]+)/;

/** The statuses that say the refresh token is not valid: it expired, it was ended by a sign-out, or it is damaged. */
const INVALID_REFRESH_STATUSES = [401, 403, 422];

/**
 * Send a request to the backend. It fails when the backend does not answer in time.
 * Cookies are never used: a phone has no browser to keep them safe, so the refresh token is kept by hand (see `storage.ts`).
 */
async function send(path: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); }, REQUEST_TIMEOUT_MS);
    try {
        return await fetch(`${BACKEND_URL}/api/${path}`, { ...init, credentials: 'omit', signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Read a response body and add the HTTP status to it.
 * This is the one place the app trusts the backend's JSON: the cast says "the route sent what its type says".
 */
async function readResult<R extends { status: number }>(response: Response): Promise<R> {
    const body = (await response.json()) as Omit<R, 'status'>;
    return { ...body, status: response.status } as R;
}

/** Keep the refresh token that the backend put in the cookie of a response. The web leaves this to the browser. */
async function keepRefreshToken(response: Response): Promise<void> {
    const token = response.headers.get('set-cookie')?.match(REFRESH_COOKIE_PATTERN)?.[1];
    if (token !== undefined) await saveRefreshToken(token);
}

/** Send an unauthenticated JSON request, and include its HTTP status. A sign-in or a registration also gives the refresh token. */
export async function unauthFetch<R extends { status: number }>(options: RequestOptions): Promise<R> {
    const response = await send(options.path, {
        method: options.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options.body)
    });
    if (response.ok) await keepRefreshToken(response);
    return readResult<R>(response);
}

/** Request fresh credentials with the refresh token of the phone. Return null when there is no valid refresh session. */
export async function refreshAccessToken(): Promise<Credentials | null> {
    const token = await loadRefreshToken();
    if (token === null) return null;
    const response = await send('refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: `refresh_token=${token}` }
    });
    if (INVALID_REFRESH_STATUSES.includes(response.status)) {
        await clearRefreshToken();
        return null;
    }
    const result = (await response.json()) as ApiBody<Credentials>;
    if (!result.success) throw new Error(result.error || 'Token refresh failed');
    await keepRefreshToken(response);
    return result;
}

/** Send a JSON request with the supplied access token. */
function sendAuthenticated(options: RequestOptions, token: string | null): Promise<Response> {
    return send(options.path, {
        method: options.method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(options.body)
    });
}

/** Send an authenticated request and retry once after a token refresh. When the sign-in cannot be renewed, the user is signed out. */
export async function apiFetch<R extends { status: number }>(options: RequestOptions): Promise<R> {
    const response = await sendAuthenticated(options, authStore.get().accessToken);
    if (response.status !== 401) return readResult<R>(response);
    const credentials = await refreshAccessToken();
    if (credentials === null) {
        setSignedOut();
        throw new StatusError('Please sign in again.', 401);
    }
    setSignedIn(credentials);
    const retry = await sendAuthenticated(options, credentials.access_token);
    if (retry.status === 401) {
        setSignedOut();
        throw new StatusError('Unauthorized: Please sign in.', 401);
    }
    return readResult<R>(retry);
}
