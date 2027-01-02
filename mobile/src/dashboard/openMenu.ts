import { createContext } from 'react';

/** The session of the history whose menu shows. Only one shows at a time. */
interface OpenSessionMenu {
    /** The session, or null when no menu shows. */
    sessionId: string | null;
    /** True while the menu closes. */
    isLeaving: boolean;
    /** Open the menu of a session, or close the one that is open with null. */
    setOpenId: (sessionId: string | null) => void;
}

/** What the Dashboard tells its rows about the open menu. The row and the day that hold it are drawn over the ones after them. */
export const OpenSessionMenuContext = createContext<OpenSessionMenu>({
    sessionId: null,
    isLeaving: false,
    setOpenId: () => undefined
});
