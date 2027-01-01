import { withCssVariables } from '../lib/css';

/** The sparks that rise from the flame: where they start, how big they are, and when they start. */
const EMBERS = [
    { x: 44, y: 110, radius: 4, delay: 1.1 },
    { x: 92, y: 60, radius: 3, delay: 1.9 },
    { x: 158, y: 60, radius: 4.5, delay: 1.4 },
    { x: 196, y: 110, radius: 3, delay: 2.3 },
    { x: 214, y: 150, radius: 4, delay: 1.7 }
] as const;

/** Return the size of the flame for a streak, from 0 to 1. It is small on day 1 and whole from day 10. */
function getFlameScale(streak: number): number {
    return Math.min(1, 0.6 + streak * 0.04);
}

/** Draw the flame of the streak screen. It lights up, hops when the number changes, and keeps burning. The stylesheet moves its shapes. */
export function Flame({ streak }: { streak: number }) {
    return (
        <svg
            className="streak-flame"
            viewBox="0 0 240 290"
            aria-hidden="true"
            style={withCssVariables({}, { '--flame-scale': String(getFlameScale(streak)) })}
        >
            <ellipse className="streak-flame-shadow" cx="120" cy="268" rx="84" ry="13" />
            <g className="streak-flame-ignite">
                {EMBERS.map(/** Draw one spark. */ ({ x, y, radius, delay }) => (
                    <circle key={x} className="streak-ember" cx={x} cy={y} r={radius} style={{ animationDelay: `${delay}s` }} />
                ))}
                <g className="streak-flame-hop">
                    <path className="streak-flame-back" d="M120 262C62 262 28 222 28 170C25 128 62 104 58 74C88 80 94 92 96 110C112 84 130 54 132 8C164 42 212 104 212 172C212 224 176 262 120 262Z" />
                    <path className="streak-flame-body" d="M120 262C62 262 28 222 28 170C28 122 62 104 72 62C88 80 94 92 96 110C112 84 122 50 112 14C164 42 212 104 212 172C212 224 176 262 120 262Z" />
                    <path className="streak-flame-heart" d="M120 262C88 262 70 240 70 214C70 184 100 172 112 138C140 160 170 184 170 214C170 240 152 262 120 262Z" />
                </g>
            </g>
        </svg>
    );
}
