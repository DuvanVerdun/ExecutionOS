import { useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { ProgressRing } from '@/components/ProgressRing';
import { useT } from '@/i18n/i18n';
import { at } from '@/lib/arrays';
import { formatSessionDateLabel } from '@/lib/dates';
import { formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { DailySummary, HistorySession } from '@/types/session';
import { refreshDashboard, setSessionMission } from './dashboard';
import { OpenSessionMenuContext } from './openMenu';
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

/** Draw the summary of a day of sessions: each number and what it counts. */
function DailySummaryLine({ summary }: { summary: DailySummary }) {
    const t = useT();
    const facts = [
        { value: String(summary.totalSessions), label: t('dashboard.dailySessions') },
        { value: formatDurationHoursMinutes(summary.totalTimeSeconds), label: t('dashboard.dailyFocused') },
        { value: `${Math.round(summary.averageCompletionPercentage)}%`, label: t('dashboard.dailyCompletion') }
    ];
    return (
        <View style={styles.summary}>
            {facts.map(/** Draw one number and its label. */ ({ value, label }) => (
                <Text key={label} style={styles.detail}><Text style={styles.number}>{value}</Text> {label}</Text>
            ))}
        </View>
    );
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

/** Draw a session on two lines, the mission and then its category beside the time worked and the target, with its completion and its menu at the end. */
function SessionLine({ mission, session, menu }: SessionLineProps) {
    const t = useT();
    const focused = formatDurationHoursMinutes(session.actualTimeSeconds);
    const target = formatDurationHoursMinutes(session.targetTimeSeconds);
    return (
        <View style={styles.row}>
            <View style={styles.info}>
                <Text style={styles.mission}>{mission}</Text>
                <View style={styles.details}>
                    {session.category && (
                        <View style={styles.category}>
                            <Text style={styles.categoryLabel}>{t(`category.${session.category}`)}</Text>
                        </View>
                    )}
                    <Text accessibilityLabel={`${t('session.focused', { time: focused })}, ${t('session.target', { time: target })}`} style={styles.detail}>
                        <Text style={styles.number}>{focused}</Text> / {target}
                    </Text>
                </View>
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
    const { sessionId: menuSessionId } = useContext(OpenSessionMenuContext);

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.date}>{formatSessionDateLabel(firstSession)}</Text>
                {hasSummary && group.summary !== undefined && <DailySummaryLine summary={group.summary} />}
            </View>
            {group.sessions.map(/** Draw a session and the line above it. */ (session, index) => (
                <View key={session.id} style={[index < group.sessions.length - 1 && styles.beforeDivider, session.id === menuSessionId && styles.withMenu]}>
                    <View style={styles.divider} />
                    {renderSession(session)}
                </View>
            ))}
        </View>
    );
}

/** Draw the place of a day in the list. The day with the open menu is over the days after it, so they do not cover the menu. */
export function DayCell({ item, style, ...props }: ViewProps & { item: DayGroup }) {
    const { sessionId } = useContext(OpenSessionMenuContext);
    const hasMenu = item.sessions.some((session) => session.id === sessionId);
    return <View {...props} style={[style, hasMenu && styles.withMenu]} />;
}

const styles = StyleSheet.create({
    withMenu: {
        zIndex: 1
    },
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
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 16,
        rowGap: 4
    },
    detail: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19
    },
    number: {
        color: colors.white,
        fontFamily: fonts.medium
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
        gap: 8
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.medium,
        fontSize: 16,
        lineHeight: 21
    },
    details: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: 12,
        rowGap: 6
    },
    category: {
        paddingVertical: 2,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.page
    },
    categoryLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 12.6,
        lineHeight: 17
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
