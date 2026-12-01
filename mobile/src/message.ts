import { createStore } from '@/lib/store';

/** How long a message stays on the screen. */
const MESSAGE_DURATION_MS = 4000;

/** The short message that floats over the screens, like "Session saved". */
export const messageStore = createStore<{ text: string; isSuccess: boolean }>({ text: '', isSuccess: false });

let hideTimer: ReturnType<typeof setTimeout> | null = null;

/** Show a message for a few seconds. A success one is teal. */
export function showMessage(text: string, { isSuccess = false }: { isSuccess?: boolean } = {}): void {
    clearTimeout(hideTimer ?? undefined);
    messageStore.set({ text, isSuccess });
    hideTimer = setTimeout(() => { messageStore.set({ text: '', isSuccess: false }); }, MESSAGE_DURATION_MS);
}
