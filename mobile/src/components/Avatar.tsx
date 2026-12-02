import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme';
import type { MemberState } from '@/types/rooms';
import { ProgressRing } from './ProgressRing';

/** Draw the two bars that show a paused session. */
function PauseBars({ height }: { height: number }) {
    return (
        <View style={styles.bars}>
            <View style={[styles.bar, { height }]} />
            <View style={[styles.bar, { height }]} />
        </View>
    );
}

/** Draw the ring that shows a member's state. A member with a session shows how far it has got. A paused one has the pause bars inside. */
export function MemberRing({ state, percentage, size = 36 }: { state: MemberState; percentage: number; size?: number }) {
    return (
        <ProgressRing
            afterTargetColor={colors.reward}
            beforeTargetColor={colors.reward}
            percentage={state === 'not_working' ? 0 : percentage}
            size={size}
            thickness={size / 9}
        >
            {state === 'paused' && <PauseBars height={size / 3} />}
        </ProgressRing>
    );
}

const SIZES = { small: 40, large: 96 } as const;

interface AvatarProps {
    username: string;
    size: keyof typeof SIZES;
    state?: MemberState;
    /** How far the session has got, in percent. Only a user with a session has it. */
    percentage?: number;
}

/**
 * Draw the avatar of a user: their initial inside a ring. A user with a session shows how far it has got on the ring,
 * and the pause bars instead of the initial while it is paused. The large avatar keeps its empty ring when the user is not working.
 */
export function Avatar({ username, size, state = 'not_working', percentage = 0 }: AvatarProps) {
    const dimension = SIZES[size];
    const hasRing = state !== 'not_working' || size === 'large';
    const thickness = dimension / 12;
    return (
        <ProgressRing
            afterTargetColor={colors.reward}
            beforeTargetColor={colors.reward}
            percentage={state === 'not_working' ? 0 : percentage}
            size={dimension}
            thickness={hasRing ? thickness : 0}
        >
            <View style={[styles.face, { width: dimension - 2 * thickness - 6, height: dimension - 2 * thickness - 6 }]}>
                {state === 'paused'
                    ? <PauseBars height={dimension / 4} />
                    : <Text style={[styles.initial, { fontSize: dimension * 0.4 }]}>{username.charAt(0).toUpperCase()}</Text>}
            </View>
        </ProgressRing>
    );
}

const styles = StyleSheet.create({
    bars: {
        flexDirection: 'row',
        gap: 3
    },
    bar: {
        width: 4,
        borderRadius: 2,
        backgroundColor: colors.white
    },
    face: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 999,
        backgroundColor: colors.surfaceSelected
    },
    initial: {
        color: colors.white,
        fontFamily: fonts.bold
    }
});
