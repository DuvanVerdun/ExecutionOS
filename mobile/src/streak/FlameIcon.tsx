import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

/** The flame of the streak in the header. */
export function FlameIcon() {
    return (
        <Svg width={15} height={21} viewBox="28 8 184 254">
            <Path d="M120 262C62 262 28 222 28 170C28 122 62 104 72 62C88 80 94 92 96 110C112 84 122 50 112 14C164 42 212 104 212 172C212 224 176 262 120 262Z" fill={colors.reward} />
            <Path d="M120 262C88 262 70 240 70 214C70 184 100 172 112 138C140 160 170 184 170 214C170 240 152 262 120 262Z" fill={colors.rewardLight} />
        </Svg>
    );
}
