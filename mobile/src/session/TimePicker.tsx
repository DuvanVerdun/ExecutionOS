import { StyleSheet, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import { formatTargetTime, parseHHMMToSeconds } from '@/lib/durations';
import type { Places } from './places';
import { TIME_PRESETS } from './plan';
import type { PlanPart } from './start';
import { TimeChip } from './TimeChip';
import { TimeInput } from './TimeInput';

interface TimePickerProps {
    /** The time as HH:MM. */
    targetTime: string;
    /** True when the user typed the time, instead of choosing one of the buttons. */
    isOwnTime: boolean;
    isInvalid: boolean;
    places: Places<PlanPart>;
    onChange: (targetTime: string, isOwnTime: boolean) => void;
}

/** Draw the choice of the focus time: a button for each preset, and a field for any other time. Only the one in use is marked. */
export function TimePicker({ targetTime, isOwnTime, isInvalid, places, onChange }: TimePickerProps) {
    const t = useT();
    return (
        <View accessibilityLabel={t('mission.timeHeading')} style={styles.times}>
            {TIME_PRESETS.map(/** Draw the button of a preset. */ (preset) => (
                <TimeChip
                    key={preset}
                    ref={places.ref(preset)}
                    isSelected={!isOwnTime && preset === targetTime}
                    label={formatTargetTime(parseHHMMToSeconds(preset))}
                    onPress={() => { onChange(preset, false); }}
                />
            ))}
            <TimeInput
                ref={places.ref('own-time')}
                isInvalid={isInvalid}
                isUsed={isOwnTime}
                label={t('mission.timeLabel')}
                value={isOwnTime ? targetTime : '00:00'}
                onChange={(time) => { onChange(time, true); }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    times: {
        flexDirection: 'row',
        gap: 6
    }
});
