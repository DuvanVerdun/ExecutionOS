/** The address of the backend. Set `EXPO_PUBLIC_BACKEND_URL` to use another backend while developing. */
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? 'https://executionos.onrender.com';

/** How long a request to the backend waits for an answer. */
export const REQUEST_TIMEOUT_MS = 20000;

/** The address that a room link starts with. A link opens the web app, and the Join window of the app takes its token. */
export const ROOM_LINK_ORIGIN = 'https://executionos-mvp.netlify.app';

export const ROOM_JOIN_FRAGMENT = '#join=';

/** How often the Rooms and Room screens refresh, and how often a running room session tells the server it is alive. */
export const ROOM_POLL_INTERVAL_MS = 15000;

export const HEARTBEAT_INTERVAL_MS = 15000;

/** How much longer than the average the "Beat it" button asks for. */
export const BEAT_AVERAGE_INCREMENT_SECONDS = 60;

export const CHECKIN_INTERVAL_MS = 3600000;

export const CHECKIN_RESPONSE_MS = 300000;

/** How often the phone vibrates while a check-in waits for an answer. */
export const CHECKIN_VIBRATION_REPEAT_MS = 10000;

/** How long a room session request is retried, and how long it waits between tries. */
export const ROOM_RETRY_WINDOW_MS = 10000;

export const ROOM_RETRY_DELAY_MS = 1500;

/** How often the Profile screen refreshes the profile and the people the user follows. */
export const SOCIAL_POLL_INTERVAL_MS = 15000;

/** How long the search waits after the last key before it asks the server. */
export const SEARCH_DEBOUNCE_MS = 300;

export const SEARCH_MIN_LENGTH = 2;
