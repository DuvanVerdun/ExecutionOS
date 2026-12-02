import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { LockIcon } from '@/components/icons';
import { StatCards } from '@/components/StatCards';
import { useT, type TranslationKey } from '@/i18n/i18n';
import { addDays, formatShortMonthName, parseLocalDate } from '@/lib/dates';
import { formatAverageSessionTime, formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { CalendarState } from '@/types/dashboard';
import type { ProfileData as ProfileDataFields } from '@/types/social';

/** The space for the names of the months above the days, and between two days. */
const MONTH_ROW_HEIGHT = 18;
const DAY_GAP = 3;
const WEEK_DAYS = 7;

const LEGEND = [
    { state: 'work', label: 'streak.legendWork' },
    { state: 'rest', label: 'streak.legendRest' },
    { state: 'today', label: 'streak.legendToday' }
] as const satisfies readonly { state: CalendarState; label: TranslationKey }[];

/** The first column of a month label that starts a new month, with its name. */
interface MonthLabel {
    column: number;
    name: string;
}

/** Return the label of each month that begins in a column of the heatmap. A column is a week, and counts for the month of its Monday. */
function monthLabels(startDate: string, columns: number): MonthLabel[] {
    const start = parseLocalDate(startDate);
    const labels: MonthLabel[] = [];
    let previousMonth = -1;
    for (let column = 0; column < columns; column += 1) {
        const monday = addDays(start, column * 7);
        if (monday.getMonth() === previousMonth) continue;
        previousMonth = monday.getMonth();
        labels.push({ column, name: formatShortMonthName(monday) });
    }
    return labels;
}

/** Return how a day of the heatmap is drawn. Missed days and days that are not in the streak look like days without work. */
function dayLook(state: CalendarState): { fill: string; stroke: string } {
    if (state === 'work') return { fill: colors.reward, stroke: colors.reward };
    if (state === 'rest') return { fill: 'none', stroke: colors.reward };
    if (state === 'today') return { fill: colors.border, stroke: colors.border };
    return { fill: colors.surfaceSelected, stroke: colors.surfaceSelected };
}

/** Draw the streak of the user and their best one. */
function StreakHero({ streak }: { streak: ProfileDataFields['streak'] }) {
    const t = useT();
    return (
        <View style={styles.card}>
            <View style={styles.current}>
                <Text style={styles.streakNumber}>
                    <Text style={streak.current === 0 && styles.flameOff}>🔥</Text>
                    {` ${streak.current}`}
                </Text>
                <Text style={styles.streakLabel}>{streak.current === 1 ? t('profile.streakOne') : t('profile.streakOther')}</Text>
            </View>
            <View style={styles.best}>
                <Text style={styles.bestValue}>{streak.best}</Text>
                <Text style={styles.streakLabel}>{t('profile.bestStreak')}</Text>
            </View>
        </View>
    );
}

/** The width that the heatmap had the last time it showed, so it draws at once when it shows again. */
let lastHeatmapWidth = 0;

/** Draw the days of the last six months, one circle for each, a column for each week. */
function Heatmap({ heatmap }: { heatmap: ProfileDataFields['heatmap'] }) {
    const t = useT();
    const [width, setWidth] = useState(lastHeatmapWidth);
    const columns = heatmap.states.length / WEEK_DAYS;
    const step = width / columns;
    const radius = (step - DAY_GAP) / 2;
    return (
        <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t('profile.heatmapTitle')}</Text>
            <View accessibilityLabel={t('profile.heatmapLabel')} accessibilityRole="image" onLayout={(event) => { lastHeatmapWidth = event.nativeEvent.layout.width; setWidth(lastHeatmapWidth); }}>
                {width > 0 && (
                    <Svg height={MONTH_ROW_HEIGHT + step * WEEK_DAYS} width={width}>
                        {monthLabels(heatmap.start_date, columns).map(/** Draw the name of one month above its first column. */ (label) => (
                            <SvgText key={label.column} fill={colors.text} fontFamily={fonts.regular} fontSize={11} x={label.column * step} y={11}>{label.name}</SvgText>
                        ))}
                        {heatmap.states.map(/** Draw one day. */ (state, index) => {
                            const look = dayLook(state);
                            return (
                                <Circle
                                    key={index}
                                    cx={Math.floor(index / WEEK_DAYS) * step + step / 2}
                                    cy={MONTH_ROW_HEIGHT + (index % WEEK_DAYS) * step + step / 2}
                                    fill={look.fill}
                                    r={radius}
                                    stroke={look.stroke}
                                    strokeWidth={1.5}
                                />
                            );
                        })}
                    </Svg>
                )}
            </View>
            <View style={styles.legend}>
                {LEGEND.map(/** Draw one legend entry. */ ({ state, label }) => (
                    <View key={state} style={styles.legendEntry}>
                        <View style={[styles.marker, { backgroundColor: dayLook(state).fill, borderColor: dayLook(state).stroke }]} />
                        <Text style={styles.legendLabel}>{t(label)}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

/** Draw the four numbers of the last 30 days. */
function Stats({ stats }: { stats: ProfileDataFields['stats'] }) {
    const t = useT();
    return (
        <View style={styles.stats}>
            <Text style={styles.sectionTitle}>{t('profile.statsTitle')}</Text>
            <StatCards
                cards={[
                    { value: formatDurationHoursMinutes(stats.total_time_seconds), label: t('review.focused') },
                    { value: String(stats.total_sessions), label: t('review.sessions') },
                    { value: String(stats.days_worked), label: t('dashboard.daysWorked') },
                    {
                        value: stats.average_session_time_seconds === null ? '—' : formatAverageSessionTime(stats.average_session_time_seconds),
                        label: t('review.averageSessionTime')
                    }
                ]}
            />
        </View>
    );
}

/** Draw what a user may see of a profile: the streak, the heatmap and the stats. */
export function ProfileData({ data }: { data: ProfileDataFields }) {
    return (
        <View style={styles.data}>
            <StreakHero streak={data.streak} />
            <Heatmap heatmap={data.heatmap} />
            <Stats stats={data.stats} />
        </View>
    );
}

/** Draw what a user who may not see a profile gets in place of its data. */
export function LockedProfile({ username, isPrivate, isRequested }: { username: string; isPrivate: boolean; isRequested: boolean }) {
    const t = useT();
    const title = isPrivate ? t('profile.privateTitle') : t('profile.followToSee', { username });
    const text = !isPrivate ? t('profile.followToSeeText') : isRequested ? t('profile.privateRequested') : t('profile.privateText');
    return (
        <View style={styles.locked}>
            <LockIcon color={colors.text} />
            <Text style={styles.lockedTitle}>{title}</Text>
            <Text style={styles.lockedText}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    data: {
        gap: 16
    },
    card: {
        gap: 16,
        padding: 20,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    current: {
        alignItems: 'center',
        gap: 4
    },
    streakNumber: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 56,
        lineHeight: 68
    },
    flameOff: {
        opacity: 0.35
    },
    streakLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    best: {
        alignItems: 'center'
    },
    bestValue: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    sectionTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    legend: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16
    },
    legendEntry: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    marker: {
        width: 14,
        height: 14,
        borderWidth: 1.5,
        borderRadius: 7
    },
    legendLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14
    },
    stats: {
        gap: 12
    },
    locked: {
        alignItems: 'center',
        gap: 12,
        padding: 32,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    lockedTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 22,
        textAlign: 'center'
    },
    lockedText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 17,
        lineHeight: 24,
        textAlign: 'center'
    }
});
