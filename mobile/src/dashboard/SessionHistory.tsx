import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { at } from '@/lib/arrays';
import { formatSessionDateLabel } from '@/lib/dates';
import { formatDurationCompact } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { DailySummary, HistorySession } from '@/types/session';
import { refreshDashboard, setSessionMission } from './dashboard';
import { SessionMenu } from './SessionMenu';

/** The sessions of one local day, and the summary of that day when it has more than one session. */
export interface DayGroup<S extends { id: number; date: string } = HistorySession> {
    dateKey: string;
    sessions: S[];
    summary: DailySummary | undefined;
}

/** Draw the aggregated metrics of a day of sessions. */
function DailySummarySection({ summary }: { summary: DailySummary }) {
    const t = useT();
    return (
        <View style={styles.block}>
            <Text style={styles.summaryTitle}>{t('dashboard.dailySummary')}</Text>
            <View style={styles.metrics}>
                <Text style={styles.metric}>{t('dashboard.dailySessions', { count: summary.total_sessions })}</Text>
                <Text style={styles.metric}>{t('session.focused', { time: formatDurationCompact(summary.total_time_seconds) })}</Text>
                <Text style={styles.metric}>{t('dashboard.dailyCompletion', { percentage: Math.round(summary.average_completion_percentage) })}</Text>
            </View>
        </View>
    );
}

/** Draw the target, the focused time and the completion of a session. */
export function SessionMetrics({ session }: { session: Pick<HistorySession, 'target_time_seconds' | 'actual_time_seconds' | 'percentage_completed'> }) {
    const t = useT();
    return (
        <View style={styles.metrics}>
            <Text style={styles.metric}>{t('session.target', { time: formatDurationCompact(session.target_time_seconds) })}</Text>
            <Text style={styles.metric}>{t('session.focused', { time: formatDurationCompact(session.actual_time_seconds) })}</Text>
            <Text style={styles.metric}>{t('session.completion', { percentage: Math.floor(session.percentage_completed) })}</Text>
        </View>
    );
}

/** Draw a session of the Dashboard: its mission and menu, then its metrics. */
export function SessionRow({ session }: { session: HistorySession }) {
    return (
        <View style={styles.block}>
            <View style={styles.missionRow}>
                <Text style={styles.mission}>{session.mission}</Text>
                <SessionMenu mission={session.mission} reload={refreshDashboard} sessionId={session.id} onMissionChanged={setSessionMission} />
            </View>
            <SessionMetrics session={session} />
        </View>
    );
}

/** Draw the card of one local day: its date, its summary and its sessions. `renderSession` draws each session. */
export function DayCard<S extends { id: number; date: string }>({ group, renderSession }: { group: DayGroup<S>; renderSession: (session: S) => ReactNode }) {
    const hasSummary = group.summary !== undefined && group.summary.total_sessions > 1;
    const firstSession = at(group.sessions, 0);

    return (
        <View style={styles.card}>
            <Text style={styles.date}>{formatSessionDateLabel(firstSession)}</Text>
            {hasSummary && group.summary !== undefined && <DailySummarySection summary={group.summary} />}
            {group.sessions.map(/** Draw a session and its separator. */ (session, index) => (
                <View key={session.id} style={styles.session}>
                    {(index > 0 || hasSummary) && <View style={styles.divider} />}
                    {renderSession(session)}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 16,
        marginTop: 24,
        padding: 16,
        paddingTop: 40,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    date: {
        position: 'absolute',
        top: -18,
        left: 16,
        maxWidth: '90%',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colors.surfaceSelected,
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 15,
        overflow: 'hidden'
    },
    session: {
        gap: 16
    },
    block: {
        gap: 12
    },
    divider: {
        height: 1,
        backgroundColor: colors.border
    },
    summaryTitle: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    missionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12
    },
    mission: {
        flex: 1,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 24
    },
    metrics: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8
    },
    metric: {
        flex: 1,
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19
    }
});
