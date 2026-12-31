/** Return the code of a caught Firebase error, like `auth/invalid-credential` or `permission-denied`, or undefined when it has none. */
export function errorCode(error: unknown): string | undefined {
    return typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' ? error.code : undefined;
}
