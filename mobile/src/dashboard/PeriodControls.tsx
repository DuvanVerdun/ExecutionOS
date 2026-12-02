import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { OptionMenu } from '@/components/OptionMenu';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { formatLocalDate, formatMonthName, formatPeriodDate, parseLocalDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import type { DashboardPeriod } from '@/types/dashboard';
import { changeDashboardPeriod, dashboardStore, moveDashboardPeriod, type PeriodRange } from './dashboard';

const PERIODS = [
    { value: 'week', label: 'dashboard.week' },
    { value: 'month', label: 'dashboard.month' },
    { value: 'year', label: 'dashboard.year' },
    { value: 'all_time', label: 'dashboard.allTime' }
] as const satisfies readonly { value: DashboardPeriod; label: PlainTranslationKey }[];

/** Return the text of the period label: a month, a year, a range of days, or nothing for all time. */
function getPeriodLabel(period: DashboardPeriod, range: PeriodRange): string {
    if (period === 'all_time' || range.start_date === null) return '';
    if (period === 'month') return formatMonthName(parseLocalDate(range.start_date));
    if (period === 'year') return String(parseLocalDate(range.start_date).getFullYear());
    return `${formatPeriodDate(range.start_date)} – ${formatPeriodDate(range.end_date)}`;
}

/** Draw the buttons that move to the previous or next period, and the filter button with the list of periods. */
export function PeriodControls() {
    const t = useT();
    const { period, periodRange } = useStore(dashboardStore);
    const isAllTime = period === 'all_time';
    const today = formatLocalDate(new Date());

    return (
        <View style={styles.controls}>
            {!isAllTime && (
                <View style={styles.navigation}>
                    <Pressable
                        accessibilityLabel={t('dashboard.previousPeriod')}
                        accessibilityRole="button"
                        style={styles.step}
                        onPress={() => { void moveDashboardPeriod(-1); }}
                    >
                        <ChevronLeftIcon color={colors.text} />
                    </Pressable>
                    <Text style={styles.label}>{getPeriodLabel(period, periodRange)}</Text>
                    <Pressable
                        accessibilityLabel={t('dashboard.nextPeriod')}
                        accessibilityRole="button"
                        disabled={periodRange.end_date >= today}
                        style={[styles.step, periodRange.end_date >= today && styles.stepDisabled]}
                        onPress={() => { void moveDashboardPeriod(1); }}
                    >
                        <ChevronRightIcon color={colors.text} />
                    </Pressable>
                </View>
            )}
            <OptionMenu
                label="dashboard.choosePeriod"
                options={PERIODS}
                selected={period}
                onSelect={(value) => { void changeDashboardPeriod(value); }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    navigation: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        padding: 3,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 999,
        backgroundColor: colors.surface
    },
    step: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.surfaceSelected
    },
    stepDisabled: {
        opacity: 0.4
    },
    label: {
        paddingHorizontal: 4,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14
    }
});
