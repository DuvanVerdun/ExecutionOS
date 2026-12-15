import { apiFetch } from '@/auth/http';
import { getTimezone } from '@/lib/dates';
import type { ApiResult, HttpMethod } from '@/types/api';
import type { RoomCard, RoomHistoryPage, RoomSessionResult, RoomSnapshot, RoomSummary } from '@/types/rooms';
import type { HistoryCursor } from '@/types/session';

/** Send a room request. */
function roomFetch<R extends { status: number }>(path: string, method: HttpMethod, body?: unknown): Promise<R> {
    return apiFetch<R>({ path, method, body });
}

/** Request the rooms the user belongs to. */
export function fetchRooms(): Promise<ApiResult<{ rooms: RoomCard[] }>> {
    return roomFetch<ApiResult<{ rooms: RoomCard[] }>>('rooms', 'GET');
}

/** Request creation of a room. */
export function postRoom(name: string): Promise<ApiResult<{ room: RoomCard & { link_token: string } }>> {
    return roomFetch<ApiResult<{ room: RoomCard & { link_token: string } }>>('rooms', 'POST', { name });
}

/** Request a new name for a room. Owner only. */
export function patchRoomName(roomId: number, name: string): Promise<ApiResult<{ name: string }>> {
    return roomFetch<ApiResult<{ name: string }>>(`rooms/${roomId}`, 'PATCH', { name });
}

/** Request to join a room with its link token. */
export function postJoinRoom(linkToken: string): Promise<ApiResult<{ room: RoomCard; already_member: boolean }>> {
    return roomFetch<ApiResult<{ room: RoomCard; already_member: boolean }>>('rooms/join', 'POST', { linkToken });
}

/** Request to leave a room. */
export function postLeaveRoom(roomId: number): Promise<ApiResult<{ room_deleted: boolean }>> {
    return roomFetch<ApiResult<{ room_deleted: boolean }>>(`rooms/${roomId}/leave`, 'POST');
}

/** Request deletion of a room. */
export function deleteRoom(roomId: number): Promise<ApiResult<object>> {
    return roomFetch<ApiResult<object>>(`rooms/${roomId}`, 'DELETE');
}

/** Request a room's link token. */
export function fetchRoomLink(roomId: number): Promise<ApiResult<{ link_token: string }>> {
    return roomFetch<ApiResult<{ link_token: string }>>(`rooms/${roomId}/link`, 'GET');
}

/** Request a new link token for a room. */
export function postRefreshRoomLink(roomId: number): Promise<ApiResult<{ link_token: string }>> {
    return roomFetch<ApiResult<{ link_token: string }>>(`rooms/${roomId}/link/refresh`, 'POST');
}

/** Request a change to whether the user's missions show in a room. */
export function patchRoomMembership(roomId: number, showMissions: boolean): Promise<ApiResult<{ show_missions: boolean }>> {
    return roomFetch<ApiResult<{ show_missions: boolean }>>(`rooms/${roomId}/membership`, 'PATCH', { showMissions });
}

/** Request a room's details, summary, and ranking. */
export function fetchRoomSnapshot(roomId: number): Promise<ApiResult<RoomSnapshot>> {
    return roomFetch<ApiResult<RoomSnapshot>>(`rooms/${roomId}`, 'GET');
}

/** Request a page of a room's session history. */
export function fetchRoomSessions(roomId: number, cursor: HistoryCursor | null = null): Promise<ApiResult<RoomHistoryPage>> {
    const params = new URLSearchParams({ timezone: getTimezone() });
    if (cursor) {
        params.set('cursor_date', cursor.date);
        params.set('cursor_id', String(cursor.id));
    }
    return roomFetch<ApiResult<RoomHistoryPage>>(`rooms/${roomId}/sessions?${params.toString()}`, 'GET');
}

/** Request the user's running room session and any pending notice. */
export function fetchRoomSession(): Promise<RoomSessionResult> {
    return roomFetch<RoomSessionResult>('room-session', 'GET');
}

/** Request the start of a room session. */
export function postStartRoomSession(roomId: number, mission: string, targetTimeSeconds: number): Promise<RoomSessionResult> {
    return roomFetch<RoomSessionResult>('room-session', 'POST', { roomId, mission, targetTimeSeconds });
}

/** Request a new mission for the user's room session. The times of the session never change. */
export function patchRoomSessionMission(mission: string): Promise<RoomSessionResult> {
    return roomFetch<RoomSessionResult>('room-session', 'PATCH', { mission });
}

/** Send a room session event: pause, resume, checkin, or heartbeat. Pause and check-in carry the seconds the client counted. */
export function postRoomSessionEvent(event: 'pause' | 'resume' | 'checkin' | 'heartbeat', workedSeconds?: number): Promise<RoomSessionResult> {
    return roomFetch<RoomSessionResult>(`room-session/${event}`, 'POST', workedSeconds === undefined ? undefined : { workedSeconds });
}

/** Request that the paused room session be saved and ended, with the seconds the client counted. */
export function postFinishRoomSession(submissionId: string, actualSeconds: number): Promise<RoomSessionResult> {
    return roomFetch<RoomSessionResult>('room-session/finish', 'POST', { submissionId, actualSeconds });
}

/** Request a room's summary, optionally counting the user's running session. */
export function fetchRoomSummary(roomId: number, includeMyRunningSession: boolean): Promise<ApiResult<{ summary: RoomSummary }>> {
    return roomFetch<ApiResult<{ summary: RoomSummary }>>(`rooms/${roomId}/summary?include_my_running_session=${includeMyRunningSession}`, 'GET');
}
