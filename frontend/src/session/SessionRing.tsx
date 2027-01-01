interface SessionRingProps {
    percentage: number;
    /** True on Review, where the arc of a session that did not reach its target is red. */
    isReviewed?: boolean;
    /** True when the ring is twice as thick. */
    isBold?: boolean;
}

/** The sparks that leave the ring when the target is reached: their angle, and how big they are. */
const SPARKS = Array.from({ length: 12 }, (_, index) => ({ angle: 15 + index * 30, radius: index % 2 === 0 ? 1 : 1.4 }));

/** Where an arc starts: at the top, instead of at the right. */
const FROM_TOP = 'rotate(-90 50 50)';

/**
 * Draw how much of the target a session reached. Past the target, the ring is teal and a white arc runs around it again.
 * `transition.ts` moves its parts between Focus and Review.
 */
export function SessionRing({ percentage, isReviewed = false, isBold = false }: SessionRingProps) {
    const isPastTarget = percentage >= 100;
    const thickness = isBold ? 10 : 5;
    const circle = { cx: 50, cy: 50, r: 50 - thickness / 2, strokeWidth: thickness };
    const arc = `${Math.min(100, isPastTarget ? percentage - 100 : percentage)} 200`;

    return (
        <svg className="session-ring" data-shared="ring" viewBox="0 0 100 100" aria-hidden="true">
            <circle {...circle} className={isPastTarget ? 'session-ring-reached' : 'session-ring-track'} />
            <circle {...circle} key={isPastTarget ? 'extra' : 'progress'} className="session-ring-arc" pathLength={100} strokeDasharray={arc} transform={FROM_TOP} />
            {!isPastTarget && (
                <circle {...circle} className={isReviewed ? 'session-ring-partial' : 'session-ring-partial is-hidden'} pathLength={100} strokeDasharray={arc} transform={FROM_TOP} />
            )}
            {isPastTarget && isReviewed && (
                <>
                    <circle className="session-ring-wave" cx={50} cy={50} r={49} />
                    <circle className="session-ring-wave is-second" cx={50} cy={50} r={49} />
                    {SPARKS.map(/** Draw a spark on the ring, which flies away from its center. */ ({ angle, radius }) => (
                        <g key={angle} transform={`rotate(${angle} 50 50)`}>
                            <circle className="session-ring-spark" cx={50} cy={2} r={radius} />
                        </g>
                    ))}
                </>
            )}
        </svg>
    );
}
