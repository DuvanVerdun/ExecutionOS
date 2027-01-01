import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { CalendarState } from '@/types/dashboard';
import { WEEKDAYS } from './weekdays';

const MARK_SIZE = 38;

/** When today pops in, after the number has changed. */
const TODAY_DELAY_MS = 1500;

/** Draw the circle of a day: full with a check after work, a ring for rest, and gray for the others. */
function DayMark({ state }: { state: CalendarState | undefined }) {
    const t = useT();
    if (state === 'work') {
        return (
            <View accessible accessibilityLabel={t('streak.legendWork')} style={[styles.mark, styles.work]}>
                <Svg width={MARK_SIZE} height={MARK_SIZE} viewBox="0 0 38 38">
                    <Path d="M12.5 19.5 17 24l9-9.5" fill="none" stroke={colors.page} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
            </View>
        );
    }
    if (state === 'rest') return <View accessible accessibilityLabel={t('streak.legendRest')} style={[styles.mark, styles.rest]} />;
    return <View style={[styles.mark, styles.idle]} />;
}

/** Draw the days of this week, from Monday to Sunday. Today, the last day with work, is gray until its mark pops in. */
export function StreakWeek({ week }: { week: readonly CalendarState[] }) {
    const t = useT();
    const [todayScale] = useState(() => new Animated.Value(0));
    const today = week.lastIndexOf('work');

    useEffect(() => {
        const pop = Animated.spring(todayScale, { toValue: 1, delay: TODAY_DELAY_MS, friction: 5, useNativeDriver: true });
        pop.start();
        return () => { pop.stop(); };
    }, [todayScale]);

    return (
        <View style={styles.week}>
            {WEEKDAYS.map(/** Draw a day. */ (weekday, index) => (
                <View key={weekday} style={styles.day}>
                    <Text style={[styles.name, index === today && styles.todayName]}>{t(weekday)}</Text>
                    {index === today ? (
                        <View style={[styles.mark, styles.idle]}>
                            <Animated.View style={{ transform: [{ scale: todayScale }] }}>
                                <DayMark state={week[index]} />
                            </Animated.View>
                        </View>
                    ) : <DayMark state={week[index]} />}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    week: {
        flexDirection: 'row',
        alignSelf: 'stretch'
    },
    day: {
        flex: 1,
        alignItems: 'center',
        gap: 8
    },
    name: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14
    },
    todayName: {
        color: colors.white,
        fontFamily: fonts.bold
    },
    mark: {
        width: MARK_SIZE,
        height: MARK_SIZE,
        borderRadius: MARK_SIZE / 2
    },
    work: {
        backgroundColor: colors.reward
    },
    rest: {
        borderWidth: 3,
        borderColor: colors.reward
    },
    idle: {
        backgroundColor: colors.border
    }
});
