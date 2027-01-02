import { useLayoutEffect, useRef } from 'react';
import { useDocumentEvent } from '../hooks/useDocumentEvent';
import { useStore } from '../lib/store';
import { Screen } from '../shared/Screen';
import { FocusLayer } from './FocusLayer';
import { ReviewLayer } from './ReviewLayer';
import { playStart } from './start-transition';
import { sessionStore } from './state';
import { catchUpTimer } from './timer';
import { playTransition, type SessionPhase } from './transition';

/**
 * Draw Focus and Review as one screen with two layers, so what both have can move from one to the other.
 * Only the layer of the current phase can be seen and used. When a session starts, Focus comes out of Plan.
 */
export function SessionScreen({ phase }: { phase: SessionPhase }) {
    const stageRef = useRef<HTMLDivElement>(null);
    const shownPhase = useRef(phase);
    const { isFinishing } = useStore(sessionStore);

    useLayoutEffect(() => {
        if (!stageRef.current) return;
        if (shownPhase.current === phase) return phase === 'focus' ? playStart(stageRef.current) : undefined;
        shownPhase.current = phase;
        return playTransition(stageRef.current, phase);
    }, [phase]);

    useDocumentEvent('visibilitychange', /** Bring the timer up to date when the tab is visible again. */ () => {
        if (!document.hidden) catchUpTimer();
    });

    return (
        <Screen name={phase} className="session-screen" busy={isFinishing}>
            <div className={`session-stage is-${phase}`} ref={stageRef}>
                <FocusLayer isShown={phase === 'focus'} />
                <ReviewLayer isShown={phase === 'review'} />
            </div>
        </Screen>
    );
}
