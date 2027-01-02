import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useT } from '@/i18n/i18n';
import type { MissionValidationError } from '@/session/plan';
import { colors, fonts } from '@/theme';
import { Button } from '@/components/Button';
import type { SessionCategory } from '@/types/session';
import { CategoryPicker } from '@/session/CategoryPicker';
import { TimeInput } from '@/session/TimeInput';

interface MissionCardProps {
    mission: string;
    targetTime: string;
    category: SessionCategory;
    error: MissionValidationError | null;
    onMissionChange: (value: string) => void;
    onTargetTimeChange: (value: string) => void;
    onCategoryChange: (category: SessionCategory) => void;
    onStart: () => void;
}

/** Draw the mission card: what to work on, for how long, and the button that starts the work. The Plan screen uses it. */
export function MissionCard({ mission, targetTime, category, error, onMissionChange, onTargetTimeChange, onCategoryChange, onStart }: MissionCardProps) {
    const t = useT();
    return (
        <View style={styles.card}>
            <View style={styles.group}>
                <Text style={styles.heading}>{t('mission.heading')}</Text>
                <TextInput
                    accessibilityLabel={t('mission.label')}
                    maxLength={50}
                    placeholder={t('mission.label')}
                    placeholderTextColor={colors.text}
                    style={[styles.input, error?.field === 'mission' && styles.inputInvalid]}
                    value={mission}
                    onChangeText={onMissionChange}
                />
                {error?.field === 'mission' && <Text style={styles.error}>{error.message}</Text>}
            </View>
            <View style={styles.group}>
                <Text style={styles.heading}>{t('mission.timeHeading')}</Text>
                <TimeInput isInvalid={error?.field === 'targetTime'} label={t('mission.timeLabel')} value={targetTime} onChange={onTargetTimeChange} />
                {error?.field === 'targetTime' && <Text style={[styles.error, styles.centered]}>{error.message}</Text>}
            </View>
            <CategoryPicker category={category} onChange={onCategoryChange} />
            <Button label={t('mission.start')} onPress={onStart} />
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 32,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    group: {
        gap: 16
    },
    heading: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 26,
        lineHeight: 32,
        textAlign: 'center'
    },
    input: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 20
    },
    inputInvalid: {
        borderColor: colors.cta
    },
    error: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    centered: {
        textAlign: 'center'
    }
});
