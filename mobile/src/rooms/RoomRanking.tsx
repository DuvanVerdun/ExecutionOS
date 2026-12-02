import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MemberRing } from '@/components/Avatar';
import { LiveSessionCard } from '@/components/LiveSessionCard';
import { useNow } from '@/hooks/useNow';
import { useT } from '@/i18n/i18n';
import { formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { RankingEntry } from '@/types/rooms';
import { MEMBER_STATE_LABELS } from './copy';
import { workedSeconds } from './live-session';

/** Draw a small label pill, such as Owner or You. */
function RoomPill({ text }: { text: string }) {
    return <Text style={styles.pill}>{text}</Text>;
}

/** Draw one row of the ranking. Touching the row of a member who is working shows their session. */
function RankingRow({ member, secondsSinceAnswer }: { member: RankingEntry; secondsSinceAnswer: number }) {
    const t = useT();
    const [isOpen, setIsOpen] = useState(false);
    const { session } = member;
    const worked = session ? workedSeconds(session, member.state, secondsSinceAnswer) : 0;
    const percentage = session ? worked / session.target_time_seconds * 100 : 0;
    return (
        <View style={[styles.row, member.is_you && styles.rowYou]}>
            <Pressable
                accessibilityLabel={t(MEMBER_STATE_LABELS[member.state])}
                disabled={!session}
                style={styles.rowMain}
                onPress={() => { setIsOpen(!isOpen); }}
            >
                <Text style={styles.position}>{String(member.position)}</Text>
                <MemberRing percentage={percentage} state={member.state} />
                <View style={styles.identity}>
                    <Text numberOfLines={1} style={styles.name}>{member.username}</Text>
                    {member.is_owner && <RoomPill text={t('rooms.owner')} />}
                    {member.is_you && <RoomPill text={t('rooms.you')} />}
                </View>
                <View style={styles.totals}>
                    <Text style={styles.total}>{formatDurationHoursMinutes(member.total_time_seconds)}</Text>
                    <Text style={styles.sessions}>
                        {member.sessions_count === 1 ? t('rooms.sessionsOne') : t('rooms.sessionsOther', { count: member.sessions_count })}
                    </Text>
                </View>
            </Pressable>
            {session && isOpen && <LiveSessionCard session={session} worked={worked} />}
        </View>
    );
}

interface RoomRankingProps {
    ranking: readonly RankingEntry[];
    /** When the ranking came from the server. Without it, the running sessions stay as the server said. */
    receivedAt?: number | undefined;
}

/** Draw the ranking of the room members, in a card that has its own title. */
export function RoomRanking({ ranking, receivedAt }: RoomRankingProps) {
    const t = useT();
    const isCounting = receivedAt !== undefined && ranking.some(/** Find a member who is working. */ (member) => member.state === 'working');
    const now = useNow(isCounting);
    const secondsSinceAnswer = receivedAt === undefined ? 0 : Math.max(0, now - receivedAt) / 1000;
    return (
        <View style={styles.card}>
            <Text style={styles.title}>{t('rooms.ranking')}</Text>
            {ranking.map(/** Draw a member's row. */ (member) => <RankingRow key={member.position} member={member} secondsSinceAnswer={secondsSinceAnswer} />)}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 8,
        padding: 16,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    title: {
        marginBottom: 8,
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    row: {
        gap: 8,
        padding: 8,
        borderRadius: 16
    },
    rowYou: {
        backgroundColor: colors.surfaceSelected
    },
    rowMain: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    position: {
        width: 20,
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 16,
        textAlign: 'center'
    },
    identity: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 6
    },
    name: {
        flexShrink: 1,
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 17
    },
    pill: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        backgroundColor: colors.border,
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 12,
        overflow: 'hidden'
    },
    totals: {
        alignItems: 'flex-end'
    },
    total: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 16
    },
    sessions: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 13
    }
});
