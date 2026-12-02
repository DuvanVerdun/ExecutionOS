import { router } from 'expo-router';

/** Open the Room screen of a room. */
export function openRoom(roomId: number): void {
    router.push({ pathname: '/room/[id]', params: { id: String(roomId) } });
}

/** Leave the Room screen, back to where it was opened from, or to Rooms when nothing is behind it. */
export function goBackFromRoom(): void {
    if (router.canGoBack()) router.back();
    else router.replace('/rooms');
}

/** Leave Focus, Review or the streak screen, and open the Room screen of a room. Nothing of the finished session stays behind. */
export function returnToRoom(roomId: number): void {
    router.dismissAll();
    openRoom(roomId);
}
