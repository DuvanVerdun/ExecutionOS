import { StyleSheet, Text, View } from 'react-native';
import { SessionMetrics } from '@/dashboard/SessionHistory';
import { SessionMenu } from '@/dashboard/SessionMenu';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { RoomHistorySession } from '@/types/rooms';
import { loadRoom, setRoomSessionMission } from './room';

/** Reload the room after one of the user's sessions was deleted. */
function reloadRoom(): Promise<void> {
    return loadRoom({ silent: true, reloadHistory: true });
}

/** Draw a session of the room history: its author, its mission and its menu when it is the user's, then its metrics. */
export function RoomSessionRow({ session }: { session: RoomHistorySession }) {
    const t = useT();
    return (
        <View style={styles.block}>
            <View style={styles.missionRow}>
                <View style={styles.info}>
                    <Text style={styles.user}>
                        {session.username}
                        {session.is_former_member && <Text style={styles.former}>{` ${t('rooms.formerMember')}`}</Text>}
                    </Text>
                    <Text style={styles.mission}>{session.mission_hidden ? t('rooms.missionHidden') : session.mission}</Text>
                </View>
                {session.is_mine && (
                    <SessionMenu mission={session.mission ?? ''} reload={reloadRoom} sessionId={session.id} onMissionChanged={setRoomSessionMission} />
                )}
            </View>
            <SessionMetrics session={session} />
        </View>
    );
}

const styles = StyleSheet.create({
    block: {
        gap: 12
    },
    missionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12
    },
    info: {
        flex: 1,
        gap: 4
    },
    user: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 16
    },
    former: {
        color: colors.text,
        fontFamily: fonts.regular
    },
    mission: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 24
    }
});
