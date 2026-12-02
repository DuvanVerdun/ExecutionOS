import { ROOM_JOIN_FRAGMENT, ROOM_LINK_ORIGIN } from '@/config';

/** Return the shareable link for a room token. It opens the web app. */
export function buildRoomLink(linkToken: string): string {
    return `${ROOM_LINK_ORIGIN}/${ROOM_JOIN_FRAGMENT}${linkToken}`;
}

/** Return the room link as shown to the user, without the protocol. */
export function buildRoomDisplayLink(linkToken: string): string {
    return buildRoomLink(linkToken).replace(/^https?:\/\//, '');
}

/** Extract the token from a pasted room link or bare token. */
export function extractRoomLinkToken(value: string): string {
    const match = value.trim().replace(/\/+$/, '').match(/[A-Za-z0-9_-]+$/);
    return match?.[0] ?? '';
}
