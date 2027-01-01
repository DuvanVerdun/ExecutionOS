import { useRef, useState } from 'react';
import { useT, type TranslationKey } from '../i18n/i18n';
import { useStore } from '../lib/store';
import { waitForMinimumFeedback } from '../lib/timing';
import { syncOfflineWork } from '../session/sync';
import { Header } from '../header/Header';
import { Screen } from '../shared/Screen';
import type { DashboardMetric } from '../types/dashboard';
import {
    changeDashboardMetric,
    dashboardStore,
    handleDashboardToPlan,
    loadDashboard
} from './dashboard';
import { BackToStatsButton } from './BackToStatsButton';
import { FilterMenu } from './FilterMenu';
import { PeriodControls } from './PeriodControls';
import { SessionHistory } from './SessionHistory';
import { SummaryCards } from './SummaryCards';
import { TrendChart } from './TrendChart';

const METRICS = [
    { value: 'time', label: 'dashboard.metricTime' },
    { value: 'completion', label: 'dashboard.metricCompletion' },
    { value: 'sessions', label: 'dashboard.metricSessions' }
] as const satisfies readonly { value: DashboardMetric; label: TranslationKey }[];

/** Draw the Dashboard screen. */
export function DashboardScreen() {
    const t = useT();
    const { period, metric, surface, data, loadedKey } = useStore(dashboardStore);
    const [isRetrying, setIsRetrying] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);
    const summaryRef = useRef<HTMLElement>(null);

    /** Retry queued saves and Dashboard loading with a minimum feedback duration. */
    async function handleRetry(): Promise<void> {
        if (dashboardStore.get().isLoading || isRetrying) return;
        const feedbackStartedAt = performance.now();
        setIsRetrying(true);
        try {
            await Promise.all([syncOfflineWork(), loadDashboard(feedbackStartedAt)]);
        } finally {
            await waitForMinimumFeedback(feedbackStartedAt);
            setIsRetrying(false);
        }
    }

    return (
        <Screen name="dashboard" className="dashboard-screen">

            <div className="dashboard-container">

                <Header screen="dashboard" className="dashboard-header" />

                <section id="dashboard-content" className="dashboard-content">

                    <section ref={summaryRef} className="dashboard-stats-header" tabIndex={-1}>
                        {surface !== 'empty' && surface !== 'error' && <h2 className="dashboard-content-title">{t('dashboard.stats')}</h2>}
                        <PeriodControls />
                    </section>

                    <div id="dashboard-loading" className="dashboard-loading" role="status" aria-label={t('dashboard.loading')} style={{ display: surface === 'loading' ? 'flex' : 'none' }}>
                        <div className="dashboard-skeleton dashboard-skeleton-summary" aria-hidden="true"></div>
                        <div className="dashboard-skeleton dashboard-skeleton-chart" aria-hidden="true"></div>
                        <section className="dashboard-loading-history" aria-hidden="true">
                            <h2 className="dashboard-content-title">{t('dashboard.sessionHistory')}</h2>
                            <div className="dashboard-skeleton dashboard-skeleton-session"></div>
                        </section>
                    </div>

                    <div id="dashboard-data-container" style={{ display: surface === 'data' ? 'block' : 'none' }}>
                        {data && (
                            <>
                                <SummaryCards summary={data.summary} />

                                <section className="dashboard-trend-section">

                                    <div className="dashboard-trend-header">
                                        <h2 className="dashboard-content-title">{t('dashboard.chartTitle')}</h2>
                                        <FilterMenu
                                            label="dashboard.chooseMetric"
                                            options={METRICS}
                                            selected={metric}
                                            onSelect={changeDashboardMetric}
                                        />
                                    </div>

                                    <TrendChart key={`${loadedKey}:${metric}`} buckets={data.trend} period={period} metric={metric} />

                                </section>

                                <div ref={listRef}>
                                    <SessionHistory />
                                </div>
                            </>
                        )}
                    </div>

                    <div id="dashboard-error" className="dashboard-error" role="alert" style={{ display: surface === 'error' ? 'flex' : 'none' }}>
                        <p className="dashboard-error-message">{t('dashboard.unreachable')}<br />{t('dashboard.tryAgainSoon')}</p>
                        <button type="button" id="dashboard-retry-btn" disabled={isRetrying} onClick={() => { void handleRetry(); }}>
                            {isRetrying ? t('loading.retrying') : t('common.retry')}
                        </button>
                    </div>
                    <div id="empty-dashboard-cta-container" className="empty-dashboard-cta-container" style={{ display: surface === 'empty' ? 'flex' : 'none' }}>
                        <h2 className="empty-dashboard-cta-title">{t('dashboard.emptyTitle')}</h2>
                        <p className="empty-dashboard-cta-paragraph">{t('dashboard.emptyText')}</p>
                        <button id="empty-dashboard-start-mission-btn" className="empty-dashboard-start-mission-btn white-filled-button" onClick={handleDashboardToPlan}>
                            {t('dashboard.startMission')}
                        </button>
                    </div>

                </section>

            </div>

            <BackToStatsButton listRef={listRef} summaryRef={summaryRef} />

        </Screen>
    );
}
