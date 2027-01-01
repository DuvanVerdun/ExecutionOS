import { useRef, useState, type MouseEvent } from 'react';
import { useIsMobile } from '../hooks/useIsMobile';
import { useKeepInWindow } from '../hooks/useKeepInWindow';
import { useLeaving } from '../hooks/useLeaving';
import { useRevealedWhenInView } from '../hooks/useRevealedWhenInView';
import { useT } from '../i18n/i18n';
import { at } from '../lib/arrays';
import { withCssVariables } from '../lib/css';
import { formatLocalDate, formatTrendBucketLabel } from '../lib/dates';
import type { DashboardMetric, DashboardPeriod, TrendBucket } from '../types/dashboard';
import {
    createTrendCurvePath,
    formatTrendMetricValue,
    getNearestPoint,
    getTrendAxisTicks,
    getTrendLabelIndexes,
    getTrendMetricValue,
    type ChartPoint
} from './chart-math';
import { TrendSummary } from './TrendSummary';

/** The size of the chart in its own units, the room around the plot for the axis labels, and how many labels fit under it. */
interface ChartShape {
    width: number;
    height: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
    maxLabels: number;
    maxYearLabels: number;
}

/** The shape on wide windows. A year has room for a label under each of its months. */
const WIDE_SHAPE: ChartShape = { width: 860, height: 260, left: 68, right: 20, top: 25, bottom: 45, maxLabels: 8, maxYearLabels: 12 };

/** The shape on mobile: narrower, so its labels stay readable and its line has room. */
const MOBILE_SHAPE: ChartShape = { width: 360, height: 260, left: 72, right: 18, top: 16, bottom: 40, maxLabels: 7, maxYearLabels: 6 };

/** How long the chart stays empty when it never comes completely into view. */
const REVEAL_WAIT_MS = 3000;

interface TrendChartProps {
    buckets: TrendBucket[];
    period: DashboardPeriod;
    metric: DashboardMetric;
}

/** Draw axes, gridlines, and available trend values. The values appear once the chart is in view, the bucket that holds today is hollow and its label white because it is still open, and a card summarizes the point next to the mouse. */
export function TrendChart({ buckets, period, metric }: TrendChartProps) {
    const t = useT();
    const plotRef = useRef<HTMLDivElement>(null);
    const summaryRef = useRef<HTMLDivElement>(null);
    useKeepInWindow(summaryRef);
    const isRevealed = useRevealedWhenInView(plotRef, REVEAL_WAIT_MS);
    const shape = useIsMobile() ? MOBILE_SHAPE : WIDE_SHAPE;
    const plotWidth = shape.width - shape.left - shape.right;
    const plotHeight = shape.height - shape.top - shape.bottom;
    const [hoveredStart, setHoveredStart] = useState<string | null>(null);
    const { shown: shownStart, isLeaving } = useLeaving(isRevealed ? hoveredStart : null);
    const today = formatLocalDate(new Date());
    const currentMonth = `${today.slice(0, 7)}-01`;
    const currentBucketStart = period === 'week' || period === 'month' ? today : currentMonth;
    const trend = period === 'year'
        ? buckets.filter(/** Retain calendar buckets through the current month. */ (bucket) => bucket.bucket_start <= currentMonth)
        : buckets;

    const svgProps = {
        id: 'dashboard-trend-chart',
        width: '100%',
        height: String(shape.height),
        role: 'img',
        'aria-label': t('dashboard.trendChart'),
        viewBox: `0 0 ${shape.width} ${shape.height}`
    };
    if (trend.length === 0) return <div ref={plotRef} className="dashboard-trend-plot"><svg {...svgProps} /></div>;

    const plottedBuckets = trend.filter(/** Retain buckets through the current local day. */ (bucket) => bucket.bucket_start <= today);
    const values = plottedBuckets.map(/** Extract the selected metric from a plotted bucket. */ (bucket) =>
        getTrendMetricValue(bucket, metric)
    );
    const minimumMax = metric === 'time' ? 3600 : metric === 'completion' ? 100 : 1;
    const maxValue = Math.max(...values, minimumMax);

    const axisPoints: ChartPoint[] = trend.map(/** Calculate chart coordinates and metric data for a bucket. */ (bucket, index) => {
        const x = trend.length === 1
            ? shape.left + plotWidth / 2
            : shape.left + (index / (trend.length - 1)) * plotWidth;
        const value = getTrendMetricValue(bucket, metric);
        const y = shape.top + plotHeight - (value / maxValue) * plotHeight;
        return { x, y, value, bucket };
    });
    const points = axisPoints.filter(/** Retain chart points through the current local day. */ (point) => point.bucket.bucket_start <= today);
    const labeledPoints = getTrendLabelIndexes(axisPoints.length, period === 'year' ? shape.maxYearLabels : shape.maxLabels).map(
        /** Find the point that gets a label and a vertical gridline. */ (index) => at(axisPoints, index)
    );
    const curvePath = createTrendCurvePath(points);
    const hoveredPoint = isRevealed ? points.find(/** Find the point under the mouse. */ (point) => point.bucket.bucket_start === hoveredStart) ?? null : null;
    const summaryPoint = points.find(/** Find the point of the summary card, which stays while the card leaves. */ (point) => point.bucket.bucket_start === shownStart) ?? null;
    const sweepStart = points.length > 0 ? at(points, 0).x : 0;
    const sweepWidth = points.length > 1 ? at(points, points.length - 1).x - sweepStart : 1;

    /** Pick the point closest to the mouse while the mouse is over the plot, and none otherwise. */
    function handleMouseMove(event: MouseEvent<HTMLDivElement>): void {
        const box = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width * shape.width;
        const y = (event.clientY - box.top) / box.height * shape.height;
        const isOverPlot = x >= shape.left && x <= shape.left + plotWidth && y >= shape.top && y <= shape.top + plotHeight;
        setHoveredStart(isOverPlot ? getNearestPoint(points, x)?.bucket.bucket_start ?? null : null);
    }

    return (
        <div
            ref={plotRef}
            className="dashboard-trend-plot"
            onMouseMove={isRevealed ? handleMouseMove : undefined}
            onMouseLeave={() => { setHoveredStart(null); }}
        >
            <svg {...svgProps}>
                {getTrendAxisTicks(maxValue, metric).map(/** Draw a horizontal gridline and its axis label. */ (value) => {
                    const y = shape.top + plotHeight - (value / maxValue) * plotHeight;
                    const text = formatTrendMetricValue(value, metric);
                    return (
                        <g key={value}>
                            <line x1={shape.left} x2={shape.left + plotWidth} y1={y} y2={y} className="dashboard-trend-gridline" />
                            <text x={shape.left - 12} y={y} textAnchor="end" dominantBaseline="middle" className="dashboard-trend-axis-label">
                                {text}
                                <title>{text}</title>
                            </text>
                        </g>
                    );
                })}
                {axisPoints.map(/** Draw a vertical gridline at every bucket position of the period, labeled or not, including the ones still to come. */ (point) => (
                    <line key={point.bucket.bucket_start} x1={point.x} x2={point.x} y1={shape.top} y2={shape.top + plotHeight} className="dashboard-trend-gridline" />
                ))}
                {hoveredPoint && (
                    <line x1={hoveredPoint.x} x2={hoveredPoint.x} y1={shape.top} y2={shape.top + plotHeight} className="dashboard-trend-hover-line" />
                )}
                {isRevealed && (
                    <g className="dashboard-trend-data">
                        {curvePath && (
                            <>
                                <defs>
                                    <linearGradient id="dashboard-trend-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={shape.top} y2={shape.top + plotHeight}>
                                        <stop offset="0" stopColor="var(--color-reward)" stopOpacity="0.2" />
                                        <stop offset="1" stopColor="var(--color-reward)" stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                <path
                                    d={`${curvePath} L ${at(points, points.length - 1).x},${shape.top + plotHeight} L ${at(points, 0).x},${shape.top + plotHeight} Z`}
                                    fill="url(#dashboard-trend-fill)"
                                    className="dashboard-trend-area"
                                />
                                <path d={curvePath} className="dashboard-trend-line" />
                            </>
                        )}
                        {points.map(/** Draw a plotted point. It appears when the line reaches it. */ (point) => (
                            <circle
                                key={point.bucket.bucket_start}
                                cx={point.x}
                                cy={point.y}
                                r="4"
                                className={point.bucket.bucket_start === currentBucketStart ? 'dashboard-trend-point is-current' : 'dashboard-trend-point'}
                                style={withCssVariables({}, { '--sweep': String((point.x - sweepStart) / sweepWidth) })}
                            />
                        ))}
                    </g>
                )}
                {labeledPoints.map(/** Draw a label at an eligible bucket position. */ (point) => (
                    <text
                        key={point.bucket.bucket_start}
                        x={point.x}
                        y={shape.height - 15}
                        textAnchor="middle"
                        className={point.bucket.bucket_start === currentBucketStart ? 'dashboard-trend-axis-label is-current' : 'dashboard-trend-axis-label'}
                    >
                        {formatTrendBucketLabel(point.bucket.bucket_start, period)}
                    </text>
                ))}
            </svg>
            {summaryPoint && (
                <div
                    ref={summaryRef}
                    key={summaryPoint.bucket.bucket_start}
                    className={isLeaving ? 'streak-day-summary dashboard-trend-summary is-leaving' : 'streak-day-summary dashboard-trend-summary'}
                    role="tooltip"
                    style={{ left: `${summaryPoint.x / shape.width * 100}%`, top: `${summaryPoint.y / shape.height * 100}%` }}
                >
                    <TrendSummary bucket={summaryPoint.bucket} period={period} metric={metric} />
                </div>
            )}
        </div>
    );
}
