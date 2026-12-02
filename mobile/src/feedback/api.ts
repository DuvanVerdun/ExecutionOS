import { apiFetch } from '@/auth/http';
import type { ApiResult } from '@/types/api';

/** Submit a feedback message. */
export function postFeedback(feedbackMessage: string): Promise<ApiResult<{ message: string }>> {
    return apiFetch<ApiResult<{ message: string }>>({ path: 'feedback', method: 'POST', body: { message: feedbackMessage } });
}
