import { useEffect, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Button } from '@/components/Button';
import { useT } from '@/i18n/i18n';
import { formatDurationHoursMinutesSeconds, formatTargetTime } from '@/lib/durations';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import type { ActiveSession } from '@/types/session';
import { Entering } from './Entering';
import { fittingFontSize, POP, SETTLE, TRAVEL, useDrawnLine, useShownValue, type SessionPhase, type Timing } from './motion';
import { handleMissionChange } from './review';
import { ReviewMission } from './ReviewMission';
import { RingCelebration, SessionRing, useBreathing } from './SessionRing';
import { SharedPart } from './SharedPart';
import { reviewStore, sessionStore, type FinishLabel } from './state';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const TARGET_SIZE = 18;
const SCREEN_PADDING = 24;
const TILE_GAP = 12;
const TILE_PADDING = 12;

/** How far the sheet goes on under the screen, so its bottom never shows when it goes past its place. */
const SHEET_TAIL = 60;

/** The length of the check, a little longer than its path. */
const CHECK_LENGTH = 62;

const SHOW_TEXTS: Timing = { delay: 550, duration: 500, easing: POP };
const SHOW_FIRST_BUTTON: Timing = { delay: 620, duration: 500, easing: POP };
const SHOW_SECOND_BUTTON: Timing = { delay: 700, duration: 500, easing: POP };
const COUNT_UP: Timing = { delay: 500, duration: 900, easing: SETTLE };
const COUNT_AGAIN: Timing = { delay: 200, duration: 0, easing: Easing.linear };
const DRAW_CHECK: Timing = { delay: 750, duration: 500, easing: TRAVEL };
const OPEN_SHEET: Timing = { delay: 100, duration: 700, easing: Easing.bezier(0.2, 1.12, 0.35, 1) };
const CLOSE_SHEET: Timing = { delay: 50, duration: 500, easing: Easing.bezier(0.5, 0, 0.8, 0.4) };

/** Draw the mission, which can be edited, and the target of the session. */
function ReviewHeader({ session, isShown, missionSize }: { session: ActiveSession; isShown: boolean; missionSize: number }) {
    const t = useT();
    const { isFinishing, pendingSubmission } = useStore(sessionStore);

    return (
        <View style={styles.header}>
            <ReviewMission
                fontSize={missionSize}
                isDisabled={isFinishing || pendingSubmission !== null}
                isShown={isShown}
                mission={session.currentMission}
                onChange={handleMissionChange}
            />
            <SharedPart layer="review" part="target" size={TARGET_SIZE}>
                <Text style={styles.label}>{t('review.target', { time: formatTargetTime(session.targetTimeSeconds) })}</Text>
            </SharedPart>
        </View>
    );
}

/** Draw the time worked, on one line however long it is. */
function ReviewTime({ session, largestSize, width }: { session: ActiveSession; largestSize: number; width: number }) {
    const time = formatDurationHoursMinutesSeconds(session.actualTimeSeconds);
    const size = fittingFontSize(time, largestSize, width);

    return (
        <SharedPart layer="review" part="time" size={size}>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.value, { fontSize: size, lineHeight: largestSize * 1.25 }]}>{time}</Text>
        </SharedPart>
    );
}

/** Draw how much of the target was reached. The number counts up when Review comes, and screen readers get it whole. */
function ReviewPercentage({ percentage, isShown }: { percentage: number; isShown: boolean }) {
    const progress = useShownValue(isShown, COUNT_UP, COUNT_AGAIN, true);
    const [share, setShare] = useState(isShown ? 1 : 0);

    useEffect(() => {
        const listener = progress.addListener(({ value }) => { setShare(value); });
        return () => { progress.removeListener(listener); };
    }, [progress]);

    return <Text accessibilityLabel={`${percentage}%`} style={[styles.value, styles.percentage]}>{`${Math.round(percentage * share)}%`}</Text>;
}

/** Return the label that says whether the session reached its target. */
function useCompletionLabel(session: ActiveSession): string {
    const t = useT();
    return session.completionStatus === 'completed' ? t('review.completed') : t('review.partial');
}

interface ReviewActionsProps {
    isTargetReached: boolean;
    isShown: boolean;
    onContinue: () => void;
    onFinish: () => void;
}

/** Draw the buttons that continue the session or finish it, and the problem of a save that failed. The button that moves the session forward is filled, and comes first. */
function ReviewActions({ isTargetReached, isShown, onContinue, onFinish }: ReviewActionsProps) {
    const t = useT();
    const { isFinishing, pendingSubmission } = useStore(sessionStore);
    const { saveMessage, finishLabel } = useStore(reviewStore);
    const finishTexts: Record<FinishLabel, string> = {
        'Finish': t('review.finish'),
        'Saving…': t('review.saving'),
        'Retrying…': t('review.retrying'),
        'Try again': t('review.tryAgain')
    };

    return (
        <View style={styles.actions}>
            <View style={[styles.buttons, isTargetReached && styles.buttonsReversed]}>
                <Entering from="below" isShown={isShown} style={!isTargetReached && styles.ctaGlow} timing={isTargetReached ? SHOW_SECOND_BUTTON : SHOW_FIRST_BUTTON}>
                    <Button
                        disabled={isFinishing || pendingSubmission !== null}
                        label={t('review.continue')}
                        tone={isTargetReached ? 'quiet' : 'cta'}
                        onPress={onContinue}
                    />
                </Entering>
                <Entering from="below" isShown={isShown} style={isTargetReached && styles.rewardGlow} timing={isTargetReached ? SHOW_FIRST_BUTTON : SHOW_SECOND_BUTTON}>
                    <Button disabled={isFinishing} label={finishTexts[finishLabel]} tone={isTargetReached ? 'reward' : 'rewardOutline'} onPress={onFinish} />
                </Entering>
            </View>
            {saveMessage !== '' && <Text style={styles.saveMessage}>{saveMessage}</Text>}
        </View>
    );
}

/** Draw the check inside the ring of a session that reached its target. It is as thick as the ring. */
function RingCheck({ size, isShown }: { size: number; isShown: boolean }) {
    const { drawn, opacity } = useDrawnLine(isShown, DRAW_CHECK);

    return (
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
            <AnimatedPath
                d="M31 51 L45 65 L70 37" fill="none" opacity={opacity}
                stroke={colors.reward} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={`${CHECK_LENGTH} ${CHECK_LENGTH}`}
                strokeDashoffset={drawn.interpolate({ inputRange: [0, 1], outputRange: [CHECK_LENGTH, 0] })}
            />
        </Svg>
    );
}

interface ReviewLayerProps {
    phase: SessionPhase;
    session: ActiveSession;
    onContinue: () => void;
    onFinish: () => void;
}

/** Draw the review where the ring of Focus keeps the time inside. */
function RingReview({ phase, session, onContinue, onFinish }: ReviewLayerProps) {
    const t = useT();
    const { width, height } = useWindowDimensions();
    const { top, bottom } = useSafeAreaInsets();
    const ringSize = Math.min(272, width * 0.7, height * 0.4);
    const isShown = phase === 'review';
    const isTargetReached = session.percentageCompleted >= 100;
    const completionLabel = useCompletionLabel(session);

    return (
        <View style={[styles.ringReview, { paddingTop: top + 32, paddingBottom: bottom + 32 }]}>
            <ReviewHeader isShown={isShown} missionSize={Math.min(26, width * 0.07)} session={session} />
            <View style={styles.space} />
            <View style={[styles.ring, { width: ringSize, height: ringSize }]}>
                <SharedPart layer="review" part="ring" size={ringSize} style={StyleSheet.absoluteFill}>
                    <SessionRing isBoldOnReview={false} percentage={session.percentageCompleted} phase={phase} size={ringSize} />
                </SharedPart>
                {isTargetReached && <RingCelebration isShown={isShown} size={ringSize} />}
                <ReviewTime largestSize={ringSize * 0.14} session={session} width={ringSize * 0.8} />
                <Entering from="below" isShown={isShown} timing={SHOW_TEXTS}>
                    <Text style={styles.label}>{t('review.focused')}</Text>
                </Entering>
            </View>
            <View style={[styles.space, styles.completionSpace]}>
                <Entering from="below" isShown={isShown} style={styles.completion} timing={SHOW_TEXTS}>
                    <ReviewPercentage isShown={isShown} percentage={session.percentageCompleted} />
                    <Text style={styles.label}>{completionLabel}</Text>
                </Entering>
            </View>
            <ReviewActions isShown={isShown} isTargetReached={isTargetReached} onContinue={onContinue} onFinish={onFinish} />
        </View>
    );
}

/** Draw the review where a sheet comes over the timer and takes what the ring had inside. The ring gets bold, and holds a check when the target was reached. */
function SheetReview({ phase, session, onContinue, onFinish }: ReviewLayerProps) {
    const t = useT();
    const { width, height } = useWindowDimensions();
    const { top, bottom } = useSafeAreaInsets();
    const ringSize = Math.min(240, width * 0.62, height * 0.28);
    const tileTextWidth = (width - SCREEN_PADDING * 2 - TILE_GAP) / 2 - TILE_PADDING * 2 - 2;
    const isShown = phase === 'review';
    const isTargetReached = session.percentageCompleted >= 100;
    const completionLabel = useCompletionLabel(session);
    const ringOpacity = useBreathing(isShown && !isTargetReached);
    const opened = useShownValue(isShown, OPEN_SHEET, CLOSE_SHEET);
    const panelMovement = { transform: [{ translateY: opened.interpolate({ inputRange: [0, 1], outputRange: [Math.max(560, height * 0.7), 0] }) }] };

    return (
        <>
            <View style={[styles.stage, { paddingTop: top + 32 }]}>
                <Animated.View style={{ width: ringSize, height: ringSize, opacity: ringOpacity }}>
                    <SharedPart layer="review" part="ring" size={ringSize}>
                        <SessionRing isBoldOnReview percentage={session.percentageCompleted} phase={phase} size={ringSize} />
                    </SharedPart>
                    {isTargetReached && <RingCelebration isShown={isShown} size={ringSize} />}
                    {isTargetReached && <RingCheck isShown={isShown} size={ringSize} />}
                </Animated.View>
            </View>
            <View style={[styles.sheet, { paddingBottom: bottom + 32 }]}>
                <Animated.View style={[styles.sheetPanel, panelMovement]} />
                <ReviewHeader isShown={isShown} missionSize={Math.min(24, width * 0.064)} session={session} />
                <View style={styles.tiles}>
                    <View style={styles.tile}>
                        <Animated.View style={[styles.tilePanel, panelMovement]} />
                        <Entering from="below" isShown={isShown} style={styles.tileContent} timing={SHOW_TEXTS}>
                            <Text style={styles.label}>{completionLabel}</Text>
                            <ReviewPercentage isShown={isShown} percentage={session.percentageCompleted} />
                        </Entering>
                    </View>
                    <View style={styles.tile}>
                        <Animated.View style={[styles.tilePanel, panelMovement]} />
                        <Entering from="below" isShown={isShown} timing={SHOW_TEXTS}>
                            <Text style={styles.label}>{t('review.focused')}</Text>
                        </Entering>
                        <ReviewTime largestSize={28} session={session} width={tileTextWidth} />
                    </View>
                </View>
                <ReviewActions isShown={isShown} isTargetReached={isTargetReached} onContinue={onContinue} onFinish={onFinish} />
            </View>
        </>
    );
}

/** Draw the Review side of the session screen, in the design that the session got when it started. */
export function ReviewLayer(props: ReviewLayerProps) {
    const isShown = props.phase === 'review';

    return (
        <View aria-hidden={!isShown} pointerEvents={isShown ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, isShown && styles.shownLayer]}>
            <KeyboardAvoidingView behavior="padding" style={styles.fill}>
                <ScrollView bounces={false} contentContainerStyle={styles.content} overScrollMode="never">
                    {props.session.reviewDesign === 'ring' ? <RingReview {...props} /> : <SheetReview {...props} />}
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    shownLayer: {
        zIndex: 1
    },
    fill: {
        flex: 1
    },
    content: {
        flexGrow: 1
    },
    header: {
        alignItems: 'center',
        gap: 8,
        width: '100%'
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: TARGET_SIZE,
        lineHeight: 23,
        textAlign: 'center'
    },
    value: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontVariant: ['tabular-nums'],
        textAlign: 'center'
    },
    percentage: {
        fontSize: 28,
        lineHeight: 35
    },
    ringReview: {
        flexGrow: 1,
        alignItems: 'center',
        gap: 24,
        paddingHorizontal: SCREEN_PADDING
    },
    space: {
        flexGrow: 1,
        flexBasis: 0
    },
    completionSpace: {
        minHeight: 35
    },
    ring: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4
    },
    completion: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 10
    },
    stage: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 32
    },
    sheet: {
        gap: 24,
        paddingTop: 32,
        paddingHorizontal: SCREEN_PADDING
    },
    sheetPanel: {
        ...StyleSheet.absoluteFill,
        bottom: -SHEET_TAIL,
        borderWidth: 1,
        borderColor: colors.border,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        backgroundColor: colors.surface
    },
    tiles: {
        flexDirection: 'row',
        gap: TILE_GAP
    },
    tile: {
        flex: 1,
        alignItems: 'center',
        gap: 8,
        paddingVertical: 20,
        paddingHorizontal: TILE_PADDING
    },
    tilePanel: {
        ...StyleSheet.absoluteFill,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    tileContent: {
        alignItems: 'center',
        gap: 8
    },
    actions: {
        gap: 16,
        width: '100%'
    },
    buttons: {
        gap: 12
    },
    buttonsReversed: {
        flexDirection: 'column-reverse'
    },
    ctaGlow: {
        borderRadius: 12,
        boxShadow: '0 0 12px rgba(237, 53, 53, 0.35)'
    },
    rewardGlow: {
        borderRadius: 12,
        boxShadow: '0 0 12px rgba(16, 201, 188, 0.35)'
    },
    saveMessage: {
        color: colors.cta,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
        textAlign: 'center'
    }
});
