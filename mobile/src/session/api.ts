import { apiFetch } from '@/auth/http';
import { authStore } from '@/auth/state';
import { StatusError } from '@/lib/errors';
import type { ApiResult } from '@/types/api';
import type { SessionSubmission } from '@/types/session';

/** Submit a session for its owner and require confirmed server acceptance. */
export async function postSession(sessionData: SessionSubmission, userId: number): Promise<ApiResult<{ message: string; session_id: number }>> {
    if (userId !== authStore.get().userId) throw new Error('Session account changed');
    const result = await apiFetch<ApiResult<{ message: string; session_id: number }>>({ path: 'save-session', method: 'POST', body: sessionData });
    if (result.status < 200 || result.status >= 300 || !result.success) {
        throw new StatusError((!result.success && result.error) || 'The server did not save this session', result.status);
    }
    return result;
}
