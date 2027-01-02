import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, StyleSheet, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { useBarSpace } from '@/header/bars';
import { ScreenFrame } from '@/header/ScreenFrame';
import { useKeyboardTop } from '@/hooks/useKeyboardTop';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { MissionCard } from '@/session/MissionCard';
import { SETTLE } from '@/session/motion';
import { createPlaces } from '@/session/places';
import { startWork, validateMissionFields, type MissionValidationError } from '@/session/plan';
import { rememberPlan, type PlanPart } from '@/session/start';
import { planDraftStore } from '@/session/state';
import { planStyles } from '@/session/styles';

/** The space around the card, and between the heading and the card. */
const CARD_MARGIN = 16;
const HEADING_GAP = 24;

/** The height of the card without an error. */
const CARD_HEIGHT = 222;

/** The heading in three lines, and in one line where that does not fit. */
const LARGE_HEADING = 64;
const SMALL_HEADING = 34;
const LARGE_HEADING_HEIGHT = 3 * 1.05 * LARGE_HEADING;

/** How long the card takes to follow the keyboard. */
const FOLLOW_MS = 250;

/** Return the size of the heading that fits above the card, or 0 when none does. It is always small over the keyboard. */
function fitHeading(room: number, width: number, isKeyboardOpen: boolean): number {
    if (!isKeyboardOpen && room >= LARGE_HEADING_HEIGHT) return Math.min(LARGE_HEADING, width * 0.164);
    return room >= SMALL_HEADING * 1.05 ? Math.min(SMALL_HEADING, width * 0.087) : 0;
}

/** Draw the Plan screen: the question, and the card that starts the work at the bottom, over the navigation or over the keyboard. */
export default function PlanScreen() {
    const t = useT();
    const router = useRouter();
    const space = useBarSpace();
    const { width, height: windowHeight } = useWindowDimensions();
    const [height, setHeight] = useState(windowHeight);
    const keyboardTop = useKeyboardTop();
    const draft = useStore(planDraftStore);
    const { mission, targetTime, isOwnTime, category } = draft;
    const [error, setError] = useState<MissionValidationError | null>(null);
    const [places] = useState(() => createPlaces<PlanPart>());
    const missionInputRef = useRef<TextInputInstance>(null);

    const bottom = (keyboardTop === null ? space.bottom : Math.max(0, height - keyboardTop)) + CARD_MARGIN;
    const headingSize = fitHeading(height - space.top - bottom - CARD_HEIGHT - HEADING_GAP, width, keyboardTop !== null);
    const [shownBottom] = useState(() => new Animated.Value(bottom));
    const [shownHeadingSize] = useState(() => new Animated.Value(headingSize));

    useEffect(() => {
        const movement = Animated.parallel([
            Animated.timing(shownBottom, { toValue: bottom, duration: FOLLOW_MS, easing: SETTLE, useNativeDriver: false }),
            Animated.timing(shownHeadingSize, { toValue: headingSize, duration: FOLLOW_MS, easing: SETTLE, useNativeDriver: false })
        ]);
        movement.start();
        return () => { movement.stop(); };
    }, [bottom, headingSize, shownBottom, shownHeadingSize]);

    /** Validate the plan, start the timer and open Focus, which comes out of this screen. */
    function handleStartWork(): void {
        const validationError = validateMissionFields(mission, targetTime);
        setError(validationError);
        if (validationError) {
            if (validationError.field === 'mission') missionInputRef.current?.focus();
            return;
        }
        rememberPlan({ draft, boxes: places.measure(), headingSize, isKeyboardOpen: keyboardTop !== null });
        Keyboard.dismiss();
        startWork(mission, targetTime, category);
        router.push({ pathname: '/session', params: { from: 'plan' } });
    }

    return (
        <ScreenFrame tab="plan">
            <Animated.View
                style={[styles.screen, { paddingTop: space.top, paddingBottom: shownBottom }]}
                onLayout={(event) => { setHeight(event.nativeEvent.layout.height); }}
            >
                <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss} />
                {headingSize > 0 && (
                    <View ref={places.ref('heading')} collapsable={false} pointerEvents="none" style={styles.heading}>
                        <Animated.Text accessibilityRole="header" style={[planStyles.heading, { fontSize: shownHeadingSize, lineHeight: Animated.multiply(shownHeadingSize, 1.05) }]}>
                            {t('mission.heading')}
                        </Animated.Text>
                    </View>
                )}
                <MissionCard
                    category={category}
                    error={error}
                    isOwnTime={isOwnTime}
                    mission={mission}
                    missionInputRef={missionInputRef}
                    places={places}
                    targetTime={targetTime}
                    onCategoryChange={(value) => { planDraftStore.update({ category: value }); }}
                    onMissionChange={(value) => { planDraftStore.update({ mission: value }); setError(null); }}
                    onStart={handleStartWork}
                    onTargetTimeChange={(value, isOwn) => { planDraftStore.update({ targetTime: value, isOwnTime: isOwn }); setError(null); }}
                />
            </Animated.View>
        </ScreenFrame>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingHorizontal: CARD_MARGIN
    },
    heading: {
        marginHorizontal: 8,
        marginBottom: HEADING_GAP
    }
});
