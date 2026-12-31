import { readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';

export const PROJECT_ID = 'executionos-f62a4';

/** Start the admin SDK with a service account key kept outside the repository. It skips the security rules. */
export function startAdmin(keyPath) {
    if (!keyPath) throw new Error('Give the path of the service account key');
    const key = JSON.parse(readFileSync(keyPath, 'utf8'));
    if (key.project_id !== PROJECT_ID) throw new Error(`The key is not of ${PROJECT_ID}`);
    return initializeApp({ credential: cert(key) });
}
