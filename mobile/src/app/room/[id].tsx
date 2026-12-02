import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ChevronLeftIcon } from '@/components/icons';
import { MissionCard } from '@/components/MissionCard';
import { Pulse } from '@/components/Pulse';
import { BEAT_AVERAGE_INCREMENT_SECONDS } from '@/config';
import { DayCard, type DayGroup } from '@/dashboard/SessionHistory';
import { useT } from '@/i18n/i18n';
import { groupSessionsByLocalDate } from '@/lib/dates';
import { formatSecondsAsHHMM } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { goBackFromRoom } from '@/rooms/navigation';
import { enterRoomScreen, handleRoomHistoryRetry, leaveRoomScreen, loadMoreRoomSessions, pollRoom, roomMenuHooks } from '@/rooms/room';
import { startRoomWork } from '@/rooms/room-session';
import { roomSessionStore } from '@/rooms/room-session-state';
import { RoomSessionRow } from '@/rooms/RoomHistory';
import { RenameRoomModal } from '@/rooms/RoomModals';
import { RoomMenu } from '@/rooms/RoomMenu';
import { RoomRanking } from '@/rooms/RoomRanking';
import { RoomSummaryCards } from '@/rooms/RoomSummaryCards';
import { roomStore } from '@/rooms/state';
import { validateMissionFields, type MissionValidationError } from '@/session/plan';
import { colors, fonts } from '@/theme';
import type { RoomHistorySession } from '@/types/rooms';

/** Draw the Room screen: the totals, the mission card that starts a room session, the ranking, and the history of the room. */
export default function RoomScreen() {
    const t = useT();
    const { id } = useLocalSearchParams<{ id: string }>();
    const { view, snapshot, sessions, dailySummaries, historyLoaded, historyFailure, isLoadingMore } = useStore(roomStore);
    const { isBusy: isSessionBusy } = useStore(roomSessionStore);
    const [mission, setMission] = useState('');
    const [targetTime, setTargetTime] = useState('00:00');
    const [error, setError] = useState<MissionValidationError | null>(null);
    const [isRenaming, setIsRenaming] = useState(false);
    const [isRetrying, setIsRetrying] = useState(false);
    const groups: DayGroup<RoomHistorySession>[] = [...groupSessionsByLocalDate(sessions).entries()].map(
        /** Join the sessions of a day with the summary of that day. */ ([dateKey, daySessions]) => ({ dateKey, sessions: daySessions, summary: dailySummaries[dateKey] })
    );

    useEffect(() => {
        void enterRoomScreen(Number(id));
        const subscription = AppState.addEventListener('change', /** Refresh the room as soon as the app comes back. */ (state) => {
            if (state === 'active') void pollRoom();
        });
        return () => {
            subscription.remove();
            leaveRoomScreen();
        };
    }, [id]);

    /** Validate the mission card, then start the room session. */
    function handleStartWork(): void {
        if (roomSessionStore.get().active) return;
        const validationError = validateMissionFields(mission, targetTime);
        setError(validationError);
        if (validationError) return;
        void startRoomWork(mission, targetTime);
    }

    /** Fill the target time with the room average plus the beat increment. */
    function handleBeatAverage(): void {
        const average = snapshot?.summary.average_session_time_seconds ?? null;
        if (average === null) return;
        setTargetTime(formatSecondsAsHHMM(average + BEAT_AVERAGE_INCREMENT_SECONDS));
        if (error?.field === 'targetTime') setError(null);
    }

    /** Retry loading the room after a failed first load. */
    async function handleRetry(): Promise<void> {
        if (isRetrying) return;
        setIsRetrying(true);
        try {
            await enterRoomScreen(Number(id));
        } finally {
            setIsRetrying(false);
        }
    }

    const header = (
        <View style={styles.header}>
            {view === 'loading' && (
                <View accessibilityLabel={t('rooms.loadingRoom')} accessibilityRole="progressbar" style={styles.header}>
                    <Pulse style={[styles.skeleton, styles.skeletonSummary]} />
                    <Pulse style={[styles.skeleton, styles.skeletonMission]} />
                    <Pulse style={[styles.skeleton, styles.skeletonRanking]} />
                </View>
            )}
            {view === 'ready' && (
                <>
                    <RoomSummaryCards
                        averageFooter={(
                            <Pressable accessibilityRole="button" style={styles.beat} onPress={handleBeatAverage}>
                                <Text style={styles.beatLabel}>{t('rooms.beatIt')}</Text>
                            </Pressable>
                        )}
                        summary={snapshot?.summary ?? null}
                    />
                    <MissionCard
                        error={error}
                        mission={mission}
                        startDisabled={isSessionBusy}
                        targetTime={targetTime}
                        onMissionChange={(value) => { setMission(value); if (error?.field === 'mission') setError(null); }}
                        onStart={handleStartWork}
                        onTargetTimeChange={(value) => { setTargetTime(value); if (error?.field === 'targetTime') setError(null); }}
                    />
                    <RoomRanking ranking={snapshot?.ranking ?? []} receivedAt={snapshot?.received_at} />
                    <Text style={styles.sectionTitle}>{t('rooms.history')}</Text>
                </>
            )}
            {view === 'error' && (
                <View style={styles.message}>
                    <Text style={styles.messageTitle}>{`${t('dashboard.unreachable')} ${t('dashboard.tryAgainSoon')}`}</Text>
                    <Button disabled={isRetrying} label={isRetrying ? t('loading.retrying') : t('common.retry')} tone="quiet" onPress={() => { void handleRetry(); }} />
                </View>
            )}
            {view === 'unavailable' && (
                <View style={styles.message}>
                    <Text style={styles.messageTitle}>{t('rooms.unavailableTitle')}</Text>
                    <Text style={styles.messageText}>{t('rooms.unavailableText')}</Text>
                    <Button label={t('rooms.back')} tone="light" onPress={goBackFromRoom} />
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.topBar}>
                <Pressable accessibilityLabel={t('rooms.back')} accessibilityRole="button" style={styles.iconButton} onPress={goBackFromRoom}>
                    <ChevronLeftIcon color={colors.text} />
                </Pressable>
                {view === 'ready' && snapshot ? (
                    <>
                        <Text numberOfLines={1} style={styles.title}>{snapshot.room.name}</Text>
                        <RoomMenu hooks={roomMenuHooks} room={snapshot.room} onRename={() => { setIsRenaming(true); }} />
                    </>
                ) : <View style={styles.titleSpace} />}
            </View>
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <FlatList
                    contentContainerStyle={styles.content}
                    data={view === 'ready' ? groups : []}
                    keyboardShouldPersistTaps="handled"
                    keyExtractor={(group) => group.dateKey}
                    ListFooterComponent={view === 'ready' ? (
                        <View style={styles.footer}>
                            {isLoadingMore && <ActivityIndicator color={colors.text} />}
                            {historyFailure !== null && (
                                <>
                                    <Text style={styles.messageText}>{historyFailure === 'first' ? t('rooms.historyFailed') : t('common.moreSessionsFailed')}</Text>
                                    <Button label={t('common.retry')} tone="quiet" onPress={() => { void handleRoomHistoryRetry(); }} />
                                </>
                            )}
                            {historyLoaded && sessions.length === 0 && (
                                <>
                                    <Text style={styles.messageTitle}>{t('rooms.historyEmptyTitle')}</Text>
                                    <Text style={styles.messageText}>{t('rooms.historyEmptyText')}</Text>
                                </>
                            )}
                        </View>
                    ) : undefined}
                    ListHeaderComponent={header}
                    renderItem={({ item }) => <DayCard group={item} renderSession={(session) => <RoomSessionRow session={session} />} />}
                    onEndReached={() => { void loadMoreRoomSessions(); }}
                    onEndReachedThreshold={0.5}
                />
            </KeyboardAvoidingView>
            {isRenaming && snapshot && <RenameRoomModal room={snapshot.room} onClose={() => { setIsRenaming(false); }} />}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.page
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 8
    },
    iconButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 22,
        backgroundColor: colors.surface
    },
    title: {
        flex: 1,
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24
    },
    titleSpace: {
        flex: 1
    },
    content: {
        padding: 16,
        paddingBottom: 32
    },
    header: {
        gap: 16
    },
    skeleton: {
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    skeletonSummary: {
        height: 220
    },
    skeletonMission: {
        height: 320
    },
    skeletonRanking: {
        height: 240
    },
    beat: {
        alignSelf: 'flex-start',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: colors.reward,
        borderRadius: 999
    },
    beatLabel: {
        color: colors.reward,
        fontFamily: fonts.semibold,
        fontSize: 14
    },
    sectionTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    footer: {
        gap: 16,
        paddingTop: 24
    },
    message: {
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
    }
});
