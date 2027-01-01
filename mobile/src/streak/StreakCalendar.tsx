import { BlurTargetView } from 'expo-blur';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedPanel } from '@/components/AnimatedPanel';
import { BlurBackground, BlurTargetContext } from '@/components/BlurBackground';
import { Button } from '@/components/Button';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { Pulse } from '@/components/Pulse';
import { useLeaving } from '@/hooks/useLeaving';
import { useT, type TranslationKey } from '@/i18n/i18n';
import { at } from '@/lib/arrays';
import { formatLocalDate, formatMonthAndYear, formatShortDate, parseLocalDate } from '@/lib/dates';
import { formatDurationHoursMinutes } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import type { CalendarDay } from '@/types/dashboard';
import { loadStreak, shiftStreakMonth, streakStore } from './streak';

const WEEKDAYS = [
    'streak.monday', 'streak.tuesday', 'streak.wednesday', 'streak.thursday', 'streak.friday', 'streak.saturday', 'streak.sunday'
] as const satisfies readonly TranslationKey[];

const LEGEND = [
    { state: 'work', label: 'streak.legendWork' },
    { state: 'rest', label: 'streak.legendRest' },
    { state: 'today', label: 'streak.legendToday' }
] as const satisfies readonly { state: 'work' | 'rest' | 'today'; label: TranslationKey }[];

/** Return how a day looks. A day without work looks like a day that has not come yet. */
function getVisualState(day: CalendarDay): 'work' | 'rest' | 'today' | 'neutral' {
    return day.state === 'work' || day.state === 'rest' || day.state === 'today' ? day.state : 'neutral';
}

/** Where a day sits in the grid. */
interface SelectedDay {
    day: CalendarDay;
    /** The middle of the day, from the left of the grid. */
    x: number;
    /** The top of the day, from the top of the grid. */
    y: number;
}

/** Where the calendar and the summary of a day come from: the top right, and below. */
const CALENDAR_FROM = { x: 10, y: -10 };
const SUMMARY_FROM = { x: 0, y: 10 };

/** The width and height of the circle of a day. */
const DAY_SIZE = 40;

/**
 * Draw what the summary of a day says: its date, and what it holds. It hangs above the day, like the one of the web.
 * It is centered on the day, but its sides never go past the circles of the first and last columns of the grid.
 */
function DaySummary({ selected, isLeaving, gridWidth, gridHeight }: { selected: SelectedDay; isLeaving: boolean; gridWidth: number; gridHeight: number }) {
    const { day, x, y } = selected;
    const t = useT();
    const [width, setWidth] = useState(0);
    const edge = (gridWidth / 7 - DAY_SIZE) / 2;
    let detail: string;
    if (day.state === 'work') {
        const sessions = day.total_sessions === 1 ? t('streak.sessionsOne') : t('streak.sessionsOther', { count: day.total_sessions });
        detail = `${sessions} · ${t('session.focused', { time: formatDurationHoursMinutes(day.total_time_seconds) })}`;
    } else if (day.state === 'rest') {
        detail = t('landing.tip.rest');
    } else if (day.state === 'today') {
        detail = t('landing.tip.today');
    } else if (day.state === 'missed') {
        detail = t('streak.noSessions');
    } else {
        detail = t('landing.tip.future');
    }
    return (
        <View
            pointerEvents="none"
            style={[styles.summaryPlace, {
                left: width === 0 ? 0 : Math.min(Math.max(x - width / 2, edge), gridWidth - edge - width),
                bottom: gridHeight - y + 6,
                opacity: width === 0 ? 0 : 1
            }]}
            onLayout={(event) => { setWidth(event.nativeEvent.layout.width); }}
        >
            <AnimatedPanel from={SUMMARY_FROM} isLeaving={isLeaving} origin="bottom" style={styles.summary}>
                <BlurBackground />
                <Text style={styles.summaryDate}>{formatShortDate(parseLocalDate(day.date))}</Text>
                <Text style={styles.summaryDetail}>{detail}</Text>
            </AnimatedPanel>
        </View>
    );
}

/** Draw the consistency calendar of a month: a circle for each day, the legend, and the totals. Touching a day shows its summary. */
function CalendarBody() {
    const t = useT();
    const { view, calendar, restDaysRemaining, totalWorkedDays } = useStore(streakStore);
    const [selected, setSelected] = useState<SelectedDay | null>(null);
    const [gridSize, setGridSize] = useState({ width: 0, height: 0 });
    const { shown: shownDay, isLeaving } = useLeaving(selected);
    const daysRef = useRef<HostInstance | null>(null);
    const dayLayouts = useRef(new Map<string, { x: number; y: number; width: number }>());
    const isLoading = view === 'loading';

    /** Show the summary of a day, or hide it when the day is touched again. */
    function toggleSummary(day: CalendarDay): void {
        const layout = dayLayouts.current.get(day.date);
        if (layout === undefined || selected?.day.date === day.date) {
            setSelected(null);
            return;
        }
        setSelected({ day, x: layout.x + layout.width / 2, y: layout.y });
    }

    if (view === 'failed') {
        return (
            <View style={styles.failure}>
                <Text style={styles.failureText}>{t('streak.loadFailed')}</Text>
                <Button label={t('common.retry')} tone="quiet" onPress={() => { void loadStreak(); }} />
            </View>
        );
    }

    const firstDay = parseLocalDate(at(calendar.days, 0).date);
    const emptyCellsBeforeFirstDay = (firstDay.getDay() + 6) % 7;
    const today = formatLocalDate(new Date());

    return (
        <>
            <View
                accessibilityLabel={isLoading ? t('streak.loading') : undefined}
                onLayout={(event) => { setGridSize(event.nativeEvent.layout); }}
            >
                <BlurTargetView ref={daysRef} style={styles.grid}>
                    {WEEKDAYS.map(/** Draw a weekday heading. */ (weekday) => (
                        <View key={weekday} style={styles.cell}>
                            <Text style={styles.weekday}>{t(weekday)}</Text>
                        </View>
                    ))}
                    {Array.from({ length: emptyCellsBeforeFirstDay }, /** Draw an empty cell before the first day. */ (_, index) => <View key={`empty-${index}`} style={styles.cell} />)}
                    {calendar.days.map(/** Draw a day with its work, rest, today, or neutral state, dimmed when it has not come yet. */ (day) => {
                        const visualState = getVisualState(day);
                        return (
                            <View
                                key={day.date}
                                style={styles.cell}
                                onLayout={(event) => { dayLayouts.current.set(day.date, event.nativeEvent.layout); }}
                            >
                                {isLoading ? <Pulse style={[styles.day, styles.dayLoading]} /> : (
                                    <Pressable
                                        style={({ pressed }) => [styles.day, dayStyles[visualState], (pressed || selected?.day.date === day.date) && highlightedDayStyles[visualState], day.date > today && styles.dayFuture]}
                                        onPress={() => { toggleSummary(day); }}
                                    >
                                        <Text style={[styles.dayNumber, visualState === 'work' && styles.dayNumberWork]}>
                                            {parseLocalDate(day.date).getDate()}
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        );
                    })}
                </BlurTargetView>
                {shownDay !== null && !isLoading && (
                    <BlurTargetContext value={daysRef}>
                        <DaySummary key={shownDay.day.date} gridHeight={gridSize.height} gridWidth={gridSize.width} isLeaving={isLeaving} selected={shownDay} />
                    </BlurTargetContext>
                )}
            </View>
            {isLoading ? <Pulse style={styles.loadingFooter} /> : (
                <>
                    <View style={styles.footer}>
                        <View style={styles.legend}>
                            {LEGEND.map(/** Draw a legend entry. */ ({ state, label }) => (
                                <View key={state} style={styles.legendEntry}>
                                    <View style={[styles.marker, dayStyles[state]]} />
                                    <Text style={styles.legendLabel}>{t(label)}</Text>
                                </View>
                            ))}
                        </View>
                        <View style={styles.total}>
                            <Text style={styles.totalValue}>{totalWorkedDays ?? '—'}</Text>
                            <Text style={styles.totalLabel}>{t('streak.totalDays')}</Text>
                        </View>
                    </View>
                    <Text style={styles.restDays}>
                        {restDaysRemaining === 1 ? t('streak.restDaysOne') : t('streak.restDaysOther', { count: restDaysRemaining })}
                    </Text>
                </>
            )}
        </>
    );
}

/** Draw the consistency calendar over the screen. It closes when the user touches outside it. */
export function StreakCalendar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const t = useT();
    const { calendar } = useStore(streakStore);
    const { shown: shownCalendar, isLeaving } = useLeaving(isOpen ? true : null);
    const title = calendar.month === '' ? '' : formatMonthAndYear(parseLocalDate(`${calendar.month}-01`));

    return (
        <Modal animationType="none" transparent visible={shownCalendar !== null} onRequestClose={onClose}>
            <SafeAreaView style={styles.overlay}>
                <Pressable accessibilityLabel={t('header.openStreak')} style={StyleSheet.absoluteFill} onPress={onClose} />
                <AnimatedPanel from={CALENDAR_FROM} isLeaving={isLeaving} origin="top right" style={styles.card}>
                    <BlurBackground />
                    <View style={styles.monthRow}>
                        <Pressable accessibilityLabel={t('streak.previousMonth')} accessibilityRole="button" hitSlop={8} onPress={() => { shiftStreakMonth(-1); }}>
                            <ChevronLeftIcon color={colors.white} />
                        </Pressable>
                        <Text style={styles.month}>{title}</Text>
                        <Pressable accessibilityLabel={t('streak.nextMonth')} accessibilityRole="button" hitSlop={8} onPress={() => { shiftStreakMonth(1); }}>
                            <ChevronRightIcon color={colors.white} />
                        </Pressable>
                    </View>
                    <CalendarBody key={calendar.month} />
                </AnimatedPanel>
            </SafeAreaView>
        </Modal>
    );
}

const dayStyles = StyleSheet.create({
    work: { backgroundColor: colors.reward },
    rest: { borderWidth: 2, borderColor: colors.reward },
    today: { backgroundColor: colors.border },
    neutral: {}
});

/** How a day looks while it is touched or its summary is open. The work and today colors are 15% brighter, like on the web. */
const highlightedDayStyles = StyleSheet.create({
    work: { backgroundColor: '#12e7d8' },
    rest: { backgroundColor: colors.surfaceSelected },
    today: { backgroundColor: '#3b3b3b' },
    neutral: { backgroundColor: colors.surfaceSelected }
});

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
        backgroundColor: 'rgba(11, 11, 11, 0.7)'
    },
    card: {
        gap: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        overflow: 'hidden'
    },
    monthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    month: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 24
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap'
    },
    cell: {
        width: `${100 / 7}%`,
        alignItems: 'center',
        paddingVertical: 3
    },
    weekday: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    day: {
        alignItems: 'center',
        justifyContent: 'center',
        width: DAY_SIZE,
        height: DAY_SIZE,
        borderRadius: DAY_SIZE / 2
    },
    dayLoading: {
        backgroundColor: colors.surfaceSelected
    },
    dayFuture: {
        opacity: 0.4
    },
    dayNumber: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    dayNumberWork: {
        color: colors.page
    },
    summaryPlace: {
        position: 'absolute'
    },
    summary: {
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        overflow: 'hidden'
    },
    summaryDate: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    summaryDetail: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16
    },
    legend: {
        flexShrink: 0,
        gap: 8
    },
    legendEntry: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    marker: {
        width: 20,
        height: 20,
        borderRadius: 10
    },
    legendLabel: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    loadingFooter: {
        height: 110,
        borderRadius: 24,
        backgroundColor: colors.border
    },
    total: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    totalValue: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 26
    },
    totalLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        textAlign: 'center'
    },
    restDays: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    failure: {
        gap: 16
    },
    failureText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        textAlign: 'center'
    }
});
