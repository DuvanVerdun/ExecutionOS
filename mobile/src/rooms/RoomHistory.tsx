import { StyleSheet, Text } from 'react-native';
import { SessionLine } from '@/dashboard/SessionHistory';
import { SessionMenu } from '@/dashboard/SessionMenu';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { RoomHistorySession } from '@/types/rooms';
import { loadRoom, setRoomSessionMission } from './room';

/** Reload the room after one of the user's sessions was deleted. */
function reloadRoom(): Promise<void> {
    return loadRoom({ silent: true, reloadHistory: true });
}

/** Draw a session of the room history: its mission, who worked it and its times, and the menu when the session is the user's own. */
export function RoomSessionRow({ session }: { session: RoomHistorySession }) {
    const t = useT();
    return (
        <SessionLine
            mission={session.mission_hidden ? t('rooms.missionHidden') : session.mission ?? ''}
            isMissionMuted={session.mission_hidden}
            session={session}
            author={(
                <>
                    <Text style={styles.user}>{session.username}</Text>
                    {session.is_former_member && ` ${t('rooms.formerMember')}`}
                    {' · '}
                </>
            )}
            menu={session.is_mine && (
                <SessionMenu mission={session.mission ?? ''} reload={reloadRoom} sessionId={session.id} onMissionChanged={setRoomSessionMission} />
            )}
        />
    );
}

const styles = StyleSheet.create({
    user: {
        color: colors.white,
        fontFamily: fonts.semibold
    }
});
