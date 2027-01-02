import { useState, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { useT } from '@/i18n/i18n';
import type { MissionValidationError } from '@/session/plan';
import { colors, fonts } from '@/theme';
import type { SessionCategory } from '@/types/session';
import { CategoryPicker } from './CategoryPicker';
import type { Places } from './places';
import type { PlanPart } from './start';
import { PLAN_MISSION_LINE, planStyles } from './styles';
import { TimePicker } from './TimePicker';

interface MissionCardProps {
    mission: string;
    targetTime: string;
    isOwnTime: boolean;
    category: SessionCategory;
    error: MissionValidationError | null;
    missionInputRef?: RefObject<TextInputInstance | null>;
    /** What remembers where the parts of the card are, for when the session starts. */
    places: Places<PlanPart>;
    onMissionChange: (value: string) => void;
    onTargetTimeChange: (value: string, isOwnTime: boolean) => void;
    onCategoryChange: (category: SessionCategory) => void;
    onStart: () => void;
}

/** Draw the mission card, which looks like the box of a chat: the mission, its time and its category, and the button that starts. The Enter key of the keyboard starts too. */
export function MissionCard({
    mission, targetTime, isOwnTime, category, error, missionInputRef, places, onMissionChange, onTargetTimeChange, onCategoryChange, onStart
}: MissionCardProps) {
    const t = useT();
    const [isWriting, setIsWriting] = useState(false);
    const missionError = error?.field === 'mission' ? error.message : null;
    const timeError = error?.field === 'targetTime' ? error.message : null;

    return (
        <View ref={places.ref('card')} style={[styles.card, isWriting && styles.cardInUse]}>
            <View ref={places.ref('mission')} style={styles.mission}>
                <TextInput
                    ref={missionInputRef}
                    multiline
                    accessibilityLabel={t('mission.label')}
                    cursorColor={colors.cta}
                    maxLength={50}
                    placeholder={missionError ? '' : t('mission.label')}
                    placeholderTextColor={colors.text}
                    returnKeyType="go"
                    selectionColor={colors.cta}
                    style={[planStyles.mission, styles.missionInput]}
                    submitBehavior="submit"
                    textBreakStrategy="simple"
                    value={mission}
                    onBlur={() => { setIsWriting(false); }}
                    onChangeText={(text) => { onMissionChange(text.replace(/\s*\n\s*/g, ' ')); }}
                    onFocus={() => { setIsWriting(true); }}
                    onSubmitEditing={onStart}
                />
                {missionError !== null && <Text accessibilityRole="alert" pointerEvents="none" style={[planStyles.mission, styles.missionError]}>{missionError}</Text>}
            </View>
            <TimePicker isInvalid={timeError !== null} isOwnTime={isOwnTime} places={places} targetTime={targetTime} onChange={onTargetTimeChange} />
            {timeError !== null && <Text accessibilityRole="alert" style={styles.timeError}>{timeError}</Text>}
            <View style={styles.actions}>
                <CategoryPicker ref={places.ref('category')} category={category} onChange={onCategoryChange} />
                <Pressable
                    ref={places.ref('start')}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.start, mission.trim() !== '' && styles.startReady, pressed && styles.startPressed]}
                    onPress={onStart}
                >
                    <Text adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={planStyles.startLabel}>{t('mission.start')}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 12,
        paddingTop: 16,
        paddingHorizontal: 12,
        paddingBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    cardInUse: {
        borderColor: colors.text
    },
    mission: {
        height: 2 * PLAN_MISSION_LINE,
        marginHorizontal: 4,
        marginBottom: 4
    },
    missionInput: {
        flex: 1,
        padding: 0,
        textAlignVertical: 'top'
    },
    missionError: {
        ...StyleSheet.absoluteFill,
        color: colors.cta,
        fontFamily: fonts.regular
    },
    timeError: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22
    },
    actions: {
        flexDirection: 'row',
        gap: 8
    },
    start: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 56,
        paddingHorizontal: 12,
        borderRadius: 12,
        backgroundColor: colors.cta,
        boxShadow: '0 0 12px rgba(237, 53, 53, 0.35)'
    },
    startReady: {
        boxShadow: '0 0 24px rgba(237, 53, 53, 0.55)'
    },
    startPressed: {
        transform: [{ scale: 0.95 }]
    }
});
