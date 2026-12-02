import { StyleSheet, Text, View } from 'react-native';
import { formatDuration } from '@/lib/durations';
import { colors, fonts } from '@/theme';
import type { LiveSession } from '@/types/rooms';

/** Draw the summary of someone who is working: the mission when they show it, the time worked, the target, and the percentage. */
export function LiveSessionCard({ session, worked }: { session: LiveSession; worked: number }) {
    const percentage = Math.floor(worked / session.target_time_seconds * 100);
    return (
        <View style={styles.card}>
            {session.mission !== null && <Text style={styles.mission}>{session.mission}</Text>}
            <Text style={styles.detail}>{`${formatDuration(Math.floor(worked))} / ${formatDuration(session.target_time_seconds)} · ${percentage}%`}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 4,
        padding: 12,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    mission: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    detail: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14
    }
});
