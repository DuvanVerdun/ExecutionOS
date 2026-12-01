export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** What a caller gives `apiFetch` and `unauthFetch`. */
export interface RequestOptions {
    path: string;
    method: HttpMethod;
    body?: unknown;
}

/** A response that says it failed. */
export interface ApiFailure {
    success: false;
    error?: string;
    status: number;
}

/** A response that says it worked: the route's own fields plus the status. */
export type ApiSuccess<T> = T & { success: true; status: number };

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

/** The fields of a sign-in, a registration and a token refresh. */
export interface Credentials {
    message: string;
    user_id: number;
    access_token: string;
    username: string;
}
