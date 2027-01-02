import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from '@/components/ProgressRing';
import { useT } from '@/i18n/i18n';
import { at } from '@/lib/arrays';
import { formatSessionDateLabel } from '@/lib/dates';
import { formatDurationCompact } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { DailySummary, HistorySession } from '@/types/session';
import { refreshDashboard, setSessionMission } from './dashboard';
import { SessionMenu } from './SessionMenu';

/** The size of the completion ring of a session. */
const RING_SIZE = 24;

/** The width of the round menu button, kept by rows without a menu so the rings line up. */
const MENU_BUTTON_SIZE = 44;

/** The sessions of one local day, and the summary of that day when it has more than one session. */
export interface DayGroup<S extends { id: string; date: Date } = HistorySession> {
    dateKey: string;
    sessions: S[];
    summary: DailySummary | undefined;
}

/** Return the summary of a day of sessions as one line of short facts. */
function DailySummaryLine({ summary }: { summary: DailySummary }) {
    const t = useT();
    const facts = [
        t('dashboard.dailySessions', { count: summary.totalSessions }),
        t('session.focused', { time: formatDurationCompact(summary.totalTimeSeconds) }),
        t('dashboard.dailyCompletion', { percentage: Math.round(summary.averageCompletionPercentage) })
    ];
    return <Text style={styles.summary}>{facts.join(' · ')}</Text>;
}

/** Draw how much of its target a session reached: the percentage and a ring that turns teal once the target is reached. */
function SessionCompletion({ percentage }: { percentage: number }) {
    const t = useT();
    const shown = Math.floor(percentage);
    return (
        <View accessibilityLabel={t('session.completion', { percentage: shown })} accessible style={styles.completion}>
            <Text style={styles.percentage}>{`${shown}%`}</Text>
            <ProgressRing size={RING_SIZE} thickness={3} percentage={percentage} beforeTargetColor={colors.text} afterTargetColor={colors.reward} />
        </View>
    );
}

interface SessionLineProps {
    mission: string;
    session: Pick<HistorySession, 'category' | 'targetTimeSeconds' | 'actualTimeSeconds' | 'percentageCompleted'>;
    /** The menu of the session, when the user may change it. Its slot keeps its width without one, so the rings line up. */
    menu?: ReactNode;
}

/** Draw a session on two lines, the mission and then its category and its times, with its completion and its menu at the end. */
function SessionLine({ mission, session, menu }: SessionLineProps) {
    const t = useT();
    return (
        <View style={styles.row}>
            <View style={styles.info}>
                <Text style={styles.mission}>{mission}</Text>
                <Text style={styles.times}>
                    {session.category && `${t(`category.${session.category}`)} · `}
                    {t('session.focused', { time: formatDurationCompact(session.actualTimeSeconds) })}
                    {' · '}
                    {t('session.target', { time: formatDurationCompact(session.targetTimeSeconds) })}
                </Text>
            </View>
            <SessionCompletion percentage={session.percentageCompleted} />
            <View style={styles.menuSlot}>{menu}</View>
        </View>
    );
}

/** Draw a session of the Dashboard with its menu. */
export function SessionRow({ session }: { session: HistorySession }) {
    return (
        <SessionLine
            mission={session.mission}
            session={session}
            menu={<SessionMenu mission={session.mission} reload={refreshDashboard} sessionId={session.id} onMissionChanged={setSessionMission} />}
        />
    );
}

/** Draw the card of one local day: its date and its summary at the top, then its sessions. `renderSession` draws each session. */
export function DayCard<S extends { id: string; date: Date }>({ group, renderSession }: { group: DayGroup<S>; renderSession: (session: S) => ReactNode }) {
    const hasSummary = group.summary !== undefined && group.summary.totalSessions > 1;
    const firstSession = at(group.sessions, 0);

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.date}>{formatSessionDateLabel(firstSession)}</Text>
                {hasSummary && group.summary !== undefined && <DailySummaryLine summary={group.summary} />}
            </View>
            {group.sessions.map(/** Draw a session and the line above it. */ (session, index) => (
                <View key={session.id} style={index < group.sessions.length - 1 && styles.beforeDivider}>
                    <View style={styles.divider} />
                    {renderSession(session)}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        marginTop: 16,
        paddingVertical: 20,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    header: {
        gap: 4,
        paddingBottom: 14
    },
    date: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 15
    },
    summary: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19
    },
    divider: {
        height: 1,
        backgroundColor: colors.border
    },
    beforeDivider: {
        paddingBottom: 14
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingTop: 14
    },
    info: {
        flex: 1,
        gap: 4
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.medium,
        fontSize: 16,
        lineHeight: 21
    },
    times: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19
    },
    completion: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    percentage: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 15,
        fontVariant: ['tabular-nums']
    },
    menuSlot: {
        width: MENU_BUTTON_SIZE
    }
});
