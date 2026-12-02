import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { RoomCard as RoomCardData } from '@/types/rooms';
import { openRoom } from './navigation';
import { RoomMenu } from './RoomMenu';
import { roomsMenuHooks } from './rooms';

/** Draw a room card: its name, members and who is working now, its menu, and the user's total time. Touching the card opens the room. */
export function RoomCard({ room, onRename }: { room: RoomCardData; onRename: () => void }) {
    const t = useT();
    const isWorking = room.working_now_count > 0;
    return (
        <Pressable accessibilityRole="button" style={styles.card} onPress={() => { openRoom(room.id); }}>
            <View style={styles.header}>
                <View style={styles.names}>
                    <Text numberOfLines={2} style={styles.name}>{room.name}</Text>
                    <Text style={styles.members}>{room.members_count === 1 ? t('rooms.membersOne') : t('rooms.membersOther', { count: room.members_count })}</Text>
                    <View style={[styles.status, isWorking && styles.statusActive]}>
                        <View style={[styles.dot, isWorking && styles.dotActive]} />
                        <Text style={[styles.statusText, isWorking && styles.statusTextActive]}>{t('rooms.workingNow', { count: room.working_now_count })}</Text>
                    </View>
                </View>
                <RoomMenu hooks={roomsMenuHooks} room={room} onRename={onRename} />
            </View>
            <View>
                <Text style={styles.total}>{formatDurationHoursMinutes(room.my_total_time_seconds)}</Text>
                <Text style={styles.totalLabel}>{t('rooms.yourTotal')}</Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 16,
        padding: 20,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12
    },
    names: {
        flex: 1,
        gap: 4
    },
    name: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    members: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    total: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 32
    },
    totalLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    status: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999
    },
    statusActive: {
        borderColor: colors.reward
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.border
    },
    dotActive: {
        backgroundColor: colors.reward
    },
    statusText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 15
    },
    statusTextActive: {
        color: colors.reward
    }
});
