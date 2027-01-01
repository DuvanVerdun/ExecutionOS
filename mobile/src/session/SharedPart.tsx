import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, View, type StyleProp, type ViewInstance, type ViewStyle } from 'react-native';
import type { ReviewDesign } from '@/types/session';
import { MOVE_MS, TRAVEL, type SessionPhase } from './motion';

/** What Focus and Review both have. */
const SHARED_PARTS = ['ring', 'mission', 'target', 'time'] as const;
type SharedPartName = typeof SHARED_PARTS[number];

/** When each part starts to move, in milliseconds. The part that is ahead on the way leaves first, so the texts never cross. */
const DELAYS: Record<'rising' | 'falling', Record<SharedPartName, number>> = {
    rising: { ring: 80, mission: 60, target: 140, time: 140 },
    falling: { ring: 80, mission: 200, target: 120, time: 20 }
};

/** Where a part is on Review, seen from its place on Focus. */
interface Offset {
    x: number;
    y: number;
    scale: number;
}

const NO_OFFSET: Offset = { x: 0, y: 0, scale: 1 };

/** A part in one of the layers, and its size: the width of the ring, or the size of a text. */
interface Anchor {
    view: ViewInstance;
    size: number;
}

interface SessionMotion {
    phase: SessionPhase;
    /** How far each part is on its way from Focus, which is 0, to Review, which is 1. */
    progress: Record<SharedPartName, Animated.Value>;
    offsets: Partial<Record<SharedPartName, Offset>>;
    /** Remember where a part is drawn. Return the function that forgets it. */
    register: (layer: SessionPhase, part: SharedPartName, anchor: Anchor) => () => void;
}

const SessionMotionContext = createContext<SessionMotion | null>(null);

/** Return the key of a part in one of the layers. */
function anchorKey(layer: SessionPhase, part: SharedPartName): string {
    return `${layer}-${part}`;
}

/** Hand over the distance between two places of the same part, from center to center. */
function measureOffset(from: Anchor, to: Anchor, onMeasured: (offset: Offset) => void): void {
    from.view.measureInWindow((fromX, fromY, fromWidth, fromHeight) => {
        to.view.measureInWindow((toX, toY, toWidth, toHeight) => {
            onMeasured({
                x: toX + toWidth / 2 - fromX - fromWidth / 2,
                y: toY + toHeight / 2 - fromY - fromHeight / 2,
                scale: to.size / from.size
            });
        });
    });
}

/**
 * Carry what Focus and Review share from its place in the layer that leaves to its place in the layer that comes.
 * Both layers are already drawn, so their places are measured when the phase changes.
 */
export function SessionMotionProvider({ phase, design, children }: { phase: SessionPhase; design: ReviewDesign; children: ReactNode }) {
    const anchors = useRef(new Map<string, Anchor>());
    const shownPhase = useRef(phase);
    const [offsets, setOffsets] = useState<SessionMotion['offsets']>({});
    const [progress] = useState(() => {
        const start = phase === 'review' ? 1 : 0;
        return { ring: new Animated.Value(start), mission: new Animated.Value(start), target: new Animated.Value(start), time: new Animated.Value(start) };
    });

    const register = useCallback((layer: SessionPhase, part: SharedPartName, anchor: Anchor) => {
        const key = anchorKey(layer, part);
        anchors.current.set(key, anchor);
        return () => { anchors.current.delete(key); };
    }, []);

    useLayoutEffect(() => {
        if (shownPhase.current === phase) return;
        shownPhase.current = phase;
        for (const part of SHARED_PARTS) {
            const onFocus = anchors.current.get(anchorKey('focus', part));
            const onReview = anchors.current.get(anchorKey('review', part));
            if (onFocus && onReview) measureOffset(onFocus, onReview, (offset) => { setOffsets((current) => ({ ...current, [part]: offset })); });
        }
        const isFalling = (phase === 'review') === (design === 'sheet');
        const delays = DELAYS[isFalling ? 'falling' : 'rising'];
        Animated.parallel(SHARED_PARTS.map(/** Send a part to the layer that comes. */ (part) =>
            Animated.timing(progress[part], { toValue: phase === 'review' ? 1 : 0, delay: delays[part], duration: MOVE_MS, easing: TRAVEL, useNativeDriver: true })
        )).start();
    }, [phase, design, progress]);

    return <SessionMotionContext value={{ phase, progress, offsets, register }}>{children}</SessionMotionContext>;
}

interface SharedPartProps {
    /** The layer that draws it. */
    layer: SessionPhase;
    part: SharedPartName;
    /** The width of the ring, or the size of the text. */
    size: number;
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
}

/** Draw a part that both layers have. A text changes into the one of the other layer on the way, and the ring is only seen in the layer that shows. */
export function SharedPart({ layer, part, size, style, children }: SharedPartProps) {
    const motion = useContext(SessionMotionContext);
    if (!motion) throw new Error('A shared part must be inside the session screen');
    const { phase, register } = motion;
    const progress = motion.progress[part];
    const { x, y, scale } = motion.offsets[part] ?? NO_OFFSET;
    const isOnFocus = layer === 'focus';

    const anchorRef = useCallback((view: ViewInstance | null) => {
        if (view) return register(layer, part, { view, size });
        return undefined;
    }, [register, layer, part, size]);

    /** Return a value that follows the way of the part, from one end to the other. */
    function along(onFocus: number, onReview: number): Animated.AnimatedInterpolation<number> {
        return progress.interpolate({ inputRange: [0, 1], outputRange: [onFocus, onReview] });
    }

    const opacity = part === 'ring'
        ? Number(phase === layer)
        : progress.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: isOnFocus ? [1, 1, 0, 0] : [0, 0, 1, 1] });

    return (
        <View ref={anchorRef} collapsable={false} style={style}>
            <Animated.View
                style={{
                    opacity,
                    transform: [
                        { translateX: isOnFocus ? along(0, x) : along(-x, 0) },
                        { translateY: isOnFocus ? along(0, y) : along(-y, 0) },
                        { scale: isOnFocus ? along(1, scale) : along(1 / scale, 1) }
                    ]
                }}
            >
                {children}
            </Animated.View>
        </View>
    );
}
