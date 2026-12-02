import { useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { useT } from '@/i18n/i18n';
import { at } from '@/lib/arrays';
import { formatLocalDate, formatMonthAndYear, formatShortDate, formatTrendBucketLabel, parseLocalDate } from '@/lib/dates';
import { formatDurationHoursMinutes } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { DashboardMetric, DashboardPeriod, TrendBucket } from '@/types/dashboard';
import {
    createTrendCurvePath,
    formatTrendMetricValue,
    getNearestPoint,
    getTrendAxisTicks,
    getTrendLabelIndexes,
    getTrendMetricValue,
    type ChartPoint
} from './chart-math';

/** The size of the chart in its own units, and the room around the plot for the axis labels. */
const WIDTH = 360;
const HEIGHT = 260;
const LEFT = 72;
const RIGHT = 18;
const TOP = 16;
const BOTTOM = 40;
const PLOT_WIDTH = WIDTH - LEFT - RIGHT;
const PLOT_HEIGHT = HEIGHT - TOP - BOTTOM;
const MAX_LABELS = 7;
const MAX_YEAR_LABELS = 6;
const TOOLTIP_WIDTH = 190;

interface TrendChartProps {
    buckets: TrendBucket[];
    period: DashboardPeriod;
    metric: DashboardMetric;
    /** The start of the bucket whose card is open. Null when no card is open. */
    selectedStart: string | null;
    onSelect: (start: string | null) => void;
}

/** Draw what the card of a chart point says: its date, and what the selected metric holds there. */
function TrendSummary({ bucket, period, metric }: { bucket: TrendBucket; period: DashboardPeriod; metric: DashboardMetric }) {
    const t = useT();
    const date = parseLocalDate(bucket.bucket_start);
    const sessions = bucket.total_sessions === 1 ? t('streak.sessionsOne') : t('streak.sessionsOther', { count: bucket.total_sessions });
    const focused = t('session.focused', { time: formatDurationHoursMinutes(bucket.total_time_seconds) });
    let detail: string;
    if (bucket.is_rest_day) {
        detail = t('landing.tip.rest');
    } else if (metric === 'time') {
        detail = bucket.total_sessions > 0 ? `${sessions} · ${focused}` : focused;
    } else if (metric === 'completion') {
        detail = t('dashboard.completionSummary', { percent: Math.round(bucket.average_completion_percentage ?? 0) });
    } else {
        detail = bucket.total_sessions > 0 ? sessions : t('streak.noSessions');
    }
    return (
        <>
            <Text style={styles.tipTitle}>{period === 'week' || period === 'month' ? formatShortDate(date) : formatMonthAndYear(date)}</Text>
            <Text style={styles.tipDetail}>{detail}</Text>
        </>
    );
}

/** Draw axes, gridlines and the trend values. The bucket that holds today is hollow and its label white, because it is still open. Touching the plot shows a card with the point closest to the finger. The card stays until a touch lands outside the plot and the card. */
export function TrendChart({ buckets, period, metric, selectedStart, onSelect }: TrendChartProps) {
    const t = useT();
    const [width, setWidth] = useState(0);
    const today = formatLocalDate(new Date());
    const currentMonth = `${today.slice(0, 7)}-01`;
    const currentBucketStart = period === 'week' || period === 'month' ? today : currentMonth;
    const trend = period === 'year'
        ? buckets.filter(/** Retain calendar buckets through the current month. */ (bucket) => bucket.bucket_start <= currentMonth)
        : buckets;
    const height = width * HEIGHT / WIDTH;
    const scale = width / WIDTH;

    const plottedBuckets = trend.filter(/** Retain buckets through the current local day. */ (bucket) => bucket.bucket_start <= today);
    const values = plottedBuckets.map(/** Extract the selected metric from a plotted bucket. */ (bucket) => getTrendMetricValue(bucket, metric));
    const minimumMax = metric === 'time' ? 3600 : metric === 'completion' ? 100 : 1;
    const maxValue = Math.max(...values, minimumMax);

    const axisPoints: ChartPoint[] = trend.map(/** Calculate chart coordinates and metric data for a bucket. */ (bucket, index) => {
        const x = trend.length === 1 ? LEFT + PLOT_WIDTH / 2 : LEFT + (index / (trend.length - 1)) * PLOT_WIDTH;
        const value = getTrendMetricValue(bucket, metric);
        const y = TOP + PLOT_HEIGHT - (value / maxValue) * PLOT_HEIGHT;
        return { x, y, value, bucket };
    });
    const points = axisPoints.filter(/** Retain chart points through the current local day. */ (point) => point.bucket.bucket_start <= today);
    const labeledPoints = trend.length === 0
        ? []
        : getTrendLabelIndexes(axisPoints.length, period === 'year' ? MAX_YEAR_LABELS : MAX_LABELS).map(
            /** Find the point that gets a label and a vertical gridline. */ (index) => at(axisPoints, index)
        );
    const curvePath = createTrendCurvePath(points);
    const selected = points.find(/** Find the point that was touched. */ (point) => point.bucket.bucket_start === selectedStart) ?? null;

    /** Pick the point closest to the finger while it is over the plot, and none otherwise. The screen does not see this touch, so it does not close the card. */
    function handleTouch(event: GestureResponderEvent): void {
        event.stopPropagation();
        const x = event.nativeEvent.locationX / scale;
        const y = event.nativeEvent.locationY / scale;
        const isOverPlot = x >= LEFT && x <= LEFT + PLOT_WIDTH && y >= TOP && y <= TOP + PLOT_HEIGHT;
        onSelect(isOverPlot ? getNearestPoint(points, x)?.bucket.bucket_start ?? null : null);
    }

    return (
        <View
            accessibilityLabel={t('dashboard.trendChart')}
            accessibilityRole="image"
            style={styles.plot}
            onLayout={(event) => { setWidth(event.nativeEvent.layout.width); }}
            onTouchMove={handleTouch}
            onTouchStart={handleTouch}
        >
            {width > 0 && (
                <Svg width={width} height={height} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                    {getTrendAxisTicks(maxValue, metric).map(/** Draw a horizontal gridline and its axis label. */ (value) => {
                        const y = TOP + PLOT_HEIGHT - (value / maxValue) * PLOT_HEIGHT;
                        return (
                            <G key={value}>
                                <Line x1={LEFT} x2={LEFT + PLOT_WIDTH} y1={y} y2={y} stroke={colors.border} strokeWidth={1} opacity={0.35} />
                                <SvgText x={LEFT - 12} y={y + 4} textAnchor="end" fill={colors.text} fontFamily={fonts.regular} fontSize={12}>
                                    {formatTrendMetricValue(value, metric)}
                                </SvgText>
                            </G>
                        );
                    })}
                    {labeledPoints.map(/** Draw a vertical gridline at a labeled bucket position. */ (point) => (
                        <Line key={point.bucket.bucket_start} x1={point.x} x2={point.x} y1={TOP} y2={TOP + PLOT_HEIGHT} stroke={colors.border} strokeWidth={1} opacity={0.35} />
                    ))}
                    {selected && <Line x1={selected.x} x2={selected.x} y1={TOP} y2={TOP + PLOT_HEIGHT} stroke={colors.reward} strokeWidth={1.5} />}
                    {curvePath !== '' && (
                        <>
                            <Defs>
                                <LinearGradient id="trend-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={TOP} y2={TOP + PLOT_HEIGHT}>
                                    <Stop offset="0" stopColor={colors.reward} stopOpacity={0.2} />
                                    <Stop offset="1" stopColor={colors.reward} stopOpacity={0} />
                                </LinearGradient>
                            </Defs>
                            <Path
                                d={`${curvePath} L ${at(points, points.length - 1).x},${TOP + PLOT_HEIGHT} L ${at(points, 0).x},${TOP + PLOT_HEIGHT} Z`}
                                fill="url(#trend-fill)"
                            />
                            <Path d={curvePath} fill="none" stroke={colors.reward} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                        </>
                    )}
                    {points.map(/** Draw a plotted point. */ (point) => (
                        point.bucket.bucket_start === currentBucketStart
                            ? <Circle key={point.bucket.bucket_start} cx={point.x} cy={point.y} r={4} fill={colors.surface} stroke={colors.reward} strokeWidth={2.5} />
                            : <Circle key={point.bucket.bucket_start} cx={point.x} cy={point.y} r={4} fill={colors.reward} />
                    ))}
                    {labeledPoints.map(/** Draw a label at an eligible bucket position. */ (point) => (
                        <SvgText key={point.bucket.bucket_start} x={point.x} y={HEIGHT - 15} textAnchor="middle" fill={point.bucket.bucket_start === currentBucketStart ? colors.white : colors.text} fontFamily={fonts.regular} fontSize={12}>
                            {formatTrendBucketLabel(point.bucket.bucket_start, period)}
                        </SvgText>
                    ))}
                </Svg>
            )}
            {selected && (
                <View
                    style={[styles.tip, {
                        width: TOOLTIP_WIDTH,
                        left: Math.min(Math.max(selected.x * scale - TOOLTIP_WIDTH / 2, 0), width - TOOLTIP_WIDTH),
                        top: Math.max(selected.y * scale - 72, 0)
                    }]}
                    onTouchStart={(event) => { event.stopPropagation(); }}
                >
                    <TrendSummary bucket={selected.bucket} period={period} metric={metric} />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    plot: {
        width: '100%'
    },
    tip: {
        position: 'absolute',
        alignItems: 'center',
        padding: 10,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    tipTitle: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    tipDetail: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14,
        textAlign: 'center'
    }
});
