import { ROOM_JOIN_FRAGMENT } from '@/config';

/** Open the join screen for a room link that came from outside the app. Every other address opens as it is. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
    const fragmentStart = path.indexOf(ROOM_JOIN_FRAGMENT);
    if (fragmentStart === -1) return path;
    return `/join/${path.slice(fragmentStart + ROOM_JOIN_FRAGMENT.length)}`;
}
