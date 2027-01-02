import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurBackground } from '@/components/BlurBackground';
import { useBarSpace } from '@/header/bars';
import { Button } from '@/components/Button';
import { ArrowUpIcon } from '@/components/icons';
import { OptionMenu } from '@/components/OptionMenu';
import { ScreenFrame } from '@/header/ScreenFrame';
import { changeDashboardMetric, dashboardStore, loadDashboard, loadMoreSessions, retryPagination } from '@/dashboard/dashboard';
import { PeriodControls } from '@/dashboard/PeriodControls';
import { OpenSessionMenuContext } from '@/dashboard/openMenu';
import { DayCard, DayCell, SessionRow, type DayGroup } from '@/dashboard/SessionHistory';
import { SESSION_MENU_SPACE } from '@/dashboard/SessionMenu';
import { SummaryCards } from '@/dashboard/SummaryCards';
import { TrendChart } from '@/dashboard/TrendChart';
import { useLeaving } from '@/hooks/useLeaving';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { groupSessionsByLocalDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import type { DashboardMetric } from '@/types/dashboard';

const METRICS = [
    { value: 'time', label: 'dashboard.metricTime' },
    { value: 'completion', label: 'dashboard.metricCompletion' },
    { value: 'sessions', label: 'dashboard.metricSessions' }
] as const satisfies readonly { value: DashboardMetric; label: PlainTranslationKey }[];

/** Draw the placeholders of the numbers and the chart while the Dashboard loads. */
function Skeleton() {
    return (
        <View accessibilityRole="progressbar" style={styles.skeleton}>
            <View style={[styles.skeletonBlock, styles.skeletonSummary]} />
            <View style={[styles.skeletonBlock, styles.skeletonChart]} />
        </View>
    );
}

/** Draw the Dashboard screen: the numbers of a period, the trend, and the history of its sessions. */
export default function DashboardScreen() {
    const t = useT();
    const router = useRouter();
    const space = useBarSpace();
    const { period, metric, surface, data, sessions, dailySummaries, isLoadingMore, paginationFailed } = useStore(dashboardStore);
    const listRef = useRef<FlatList<DayGroup>>(null);
    const [statsHeight, setStatsHeight] = useState(0);
    const [isPastStats, setIsPastStats] = useState(false);
    const [selectedTrendStart, setSelectedTrendStart] = useState<string | null>(null);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const { shown: shownMenuId, isLeaving } = useLeaving(openMenuId);
    const openMenu = useMemo(() => ({ sessionId: shownMenuId, isLeaving, setOpenId: setOpenMenuId }), [shownMenuId, isLeaving]);
    const groups: DayGroup[] = [...groupSessionsByLocalDate(sessions).entries()].map(/** Join the sessions of a day with the summary of that day. */ ([dateKey, daySessions]) => ({
        dateKey,
        sessions: daySessions,
        summary: dailySummaries[dateKey]
    }));

    useFocusEffect(useCallback(() => {
        if (dashboardStore.get().data === null) void loadDashboard();
        return /** Close the session menu when another screen opens. */ () => { setOpenMenuId(null); };
    }, []));

    useEffect(() => {
        if (openMenuId === null) return undefined;
        const subscription = BackHandler.addEventListener('hardwareBackPress', /** Close the session menu with the Android back button. */ () => {
            setOpenMenuId(null);
            return true;
        });
        return () => { subscription.remove(); };
    }, [openMenuId]);

    const header = (
        <View style={styles.header} onLayout={(event) => { setStatsHeight(event.nativeEvent.layout.height); }}>
            <View style={styles.titleRow}>
                {surface !== 'error' && <Text style={styles.title}>{t('dashboard.stats')}</Text>}
                <PeriodControls />
            </View>
            {surface === 'loading' && <Skeleton />}
            {surface === 'error' && (
                <View style={styles.message}>
                    <Text style={styles.messageTitle}>{`${t('dashboard.unreachable')} ${t('dashboard.tryAgainSoon')}`}</Text>
                    <Button label={t('common.retry')} tone="quiet" onPress={() => { void loadDashboard(); }} />
                </View>
            )}
            {surface === 'empty' && (
                <View style={styles.message}>
                    <Text style={styles.messageTitle}>{t('dashboard.emptyTitle')}</Text>
                    <Text style={styles.messageText}>{t('dashboard.emptyText')}</Text>
                    <Button label={t('dashboard.startMission')} onPress={() => { router.navigate('/plan'); }} />
                </View>
            )}
            {surface === 'data' && data !== null && (
                <>
                    <SummaryCards summary={data.summary} />
                    <View style={styles.chartCard}>
                        <View style={styles.chartHeader}>
                            <Text style={styles.title}>{t('dashboard.chartTitle')}</Text>
                            <OptionMenu label="dashboard.chooseMetric" options={METRICS} selected={metric} onSelect={changeDashboardMetric} />
                        </View>
                        <TrendChart buckets={data.trend} metric={metric} period={period} selectedStart={selectedTrendStart} onSelect={setSelectedTrendStart} />
                    </View>
                    <Text style={styles.title}>{t('dashboard.sessionHistory')}</Text>
                </>
            )}
        </View>
    );

    return (
        <ScreenFrame
            tab="dashboard"
            overlay={isPastStats && openMenuId === null && (
                <Pressable
                    accessibilityLabel={t('dashboard.backToStats')}
                    accessibilityRole="button"
                    style={[styles.backToStats, { bottom: space.bottom + 16 }]}
                    onPress={() => { listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}
                >
                    <BlurBackground surface="button" />
                    <ArrowUpIcon color={colors.text} />
                </Pressable>
            )}
        >
            <View style={styles.screen} onTouchEnd={() => { setOpenMenuId(null); }} onTouchStart={() => { setSelectedTrendStart(null); }}>
                <OpenSessionMenuContext value={openMenu}>
                    <FlatList
                        ref={listRef}
                        contentContainerStyle={[styles.content, { paddingTop: space.top + 16, paddingBottom: space.bottom + (groups.length > 0 ? SESSION_MENU_SPACE : 32) }]}
                        CellRendererComponent={DayCell}
                        data={groups}
                        keyExtractor={(group) => group.dateKey}
                        ListFooterComponent={
                            <View style={styles.footer}>
                                {isLoadingMore && <ActivityIndicator color={colors.text} />}
                                {paginationFailed && (
                                    <>
                                        <Text style={styles.messageText}>{t('common.moreSessionsFailed')}</Text>
                                        <Button label={t('common.retry')} tone="quiet" onPress={retryPagination} />
                                    </>
                                )}
                            </View>
                        }
                        ListHeaderComponent={header}
                        renderItem={({ item }) => <DayCard group={item} renderSession={(session) => <SessionRow session={session} />} />}
                        scrollEventThrottle={100}
                        onEndReached={() => { void loadMoreSessions(); }}
                        onEndReachedThreshold={0.5}
                        onScroll={(event) => { setIsPastStats(event.nativeEvent.contentOffset.y > statsHeight); }}
                    />
                </OpenSessionMenuContext>
            </View>
        </ScreenFrame>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },
    content: {
        paddingHorizontal: 16
    },
    header: {
        gap: 16
    },
    titleRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8
    },
    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    skeleton: {
        gap: 16
    },
    skeletonBlock: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    skeletonSummary: {
        height: 220
    },
    skeletonChart: {
        height: 300
    },
    chartCard: {
        gap: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    chartHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    message: {
        alignItems: 'stretch',
        gap: 16,
        paddingVertical: 32
    },
    messageTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24,
        lineHeight: 30,
        textAlign: 'center'
    },
    messageText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 24,
        textAlign: 'center'
    },
    footer: {
        gap: 16,
        paddingTop: 24
    },
    backToStats: {
        position: 'absolute',
        right: 16,
        alignItems: 'center',
        justifyContent: 'center',
        width: 52,
        height: 52,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 26,
        overflow: 'hidden'
    }
});
