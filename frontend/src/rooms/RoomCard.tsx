import { useT } from '../i18n/i18n';
import { formatDurationHoursMinutes } from '../lib/durations';
import type { RoomCard as RoomCardData } from '../types/rooms';
import { RoomMenuItems } from './RoomMenuItems';
import { openRoom } from './room';
import { roomsMenuHooks, setRoomMenuOpen } from './rooms';
import { runRoomMenuAction } from './menu';
import { useStore } from '../lib/store';
import { roomsStore } from './state';

/** Draw a room card: its name, members and who is working now, its menu button and its menu, and the user's total time. */
export function RoomCard({ room, onRename }: { room: RoomCardData; onRename: () => void }) {
    const t = useT();
    const { openMenuRoomId, busyAction } = useStore(roomsStore);
    const isOpen = openMenuRoomId === room.id;
    const isWorking = room.working_now_count > 0;

    return (
        <article
            className="room-card"
            data-room-id={room.id}
            onClick={(event) => {
                if (event.target instanceof Element && event.target.closest('.room-menu-wrapper')) return;
                void openRoom(room.id, 'rooms');
            }}
        >
            <div className="room-card-header">
                <div className="room-card-identity">
                    <p className="room-card-name">{room.name}</p>
                    <p className="room-card-members">{room.members_count === 1 ? t('rooms.membersOne') : t('rooms.membersOther', { count: room.members_count })}</p>
                    <p className={isWorking ? 'room-card-status is-active' : 'room-card-status'}>
                        <span className={isWorking ? 'room-card-status-dot is-active' : 'room-card-status-dot'}></span>
                        <span>{t('rooms.workingNow', { count: room.working_now_count })}</span>
                    </p>
                </div>
                <div className="room-menu-wrapper">
                    <button
                        type="button"
                        className="room-menu-toggle"
                        data-action="toggle-menu"
                        aria-label={t('rooms.openMenu', { name: room.name })}
                        aria-haspopup="menu"
                        aria-expanded={isOpen}
                        onClick={() => { setRoomMenuOpen(isOpen ? null : room.id); }}
                    >
                        <span className="material-symbols-outlined" aria-hidden="true">more_vert</span>
                    </button>
                    <div className="room-menu" role="menu" hidden={!isOpen}>
                        {isOpen && (
                            <RoomMenuItems
                                room={room}
                                busyAction={busyAction}
                                onAction={(action) => { void runRoomMenuAction(action, room, roomsMenuHooks); }}
                                onRename={onRename}
                            />
                        )}
                    </div>
                </div>
            </div>
            <div>
                <p className="room-card-total">{formatDurationHoursMinutes(room.my_total_time_seconds)}</p>
                <p className="room-card-total-label">{t('rooms.yourTotal')}</p>
            </div>
        </article>
    );
}
