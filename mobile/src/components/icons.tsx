import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
    color: string;
}

/** The clipboard of the Plan tab. */
export function PlanIcon({ color }: IconProps) {
    return (
        <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <Rect x="5" y="4.5" width="14" height="17" rx="2.5" />
            <Path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 11.5h6M9 15.5h4" />
        </Svg>
    );
}

/** The bars of the Dashboard tab. */
export function DashboardIcon({ color }: IconProps) {
    return (
        <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <Rect x="4" y="12" width="4" height="8" rx="1" />
            <Rect x="10" y="4" width="4" height="16" rx="1" />
            <Rect x="16" y="9" width="4" height="11" rx="1" />
        </Svg>
    );
}

/** The person of the Settings tab. */
export function UserIcon({ color }: IconProps) {
    return (
        <Svg width={28} height={28} viewBox="0 0 48 48">
            <Circle cx="24" cy="24" r="21" fill="none" stroke={color} strokeWidth={2.5} />
            <Circle cx="24" cy="17" r="7" fill={color} />
            <Path
                d="M9.5 38C11.5 29.5 17 25.5 24 25.5C31 25.5 36.5 29.5 38.5 38C34.7 42.3 29.7 44.5 24 44.5C18.3 44.5 13.3 42.3 9.5 38Z"
                fill={color}
            />
        </Svg>
    );
}

/** The open eye of the button that shows a password. */
export function EyeIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <Circle cx="12" cy="12" r="3" />
        </Svg>
    );
}

/** The crossed eye of the button that hides a password. */
export function EyeOffIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M3 3l18 18" />
            <Path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <Path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2 3" />
            <Path d="M6.6 6.6C3.6 8.5 2 12 2 12s3.5 8 10 8a9.8 9.8 0 0 0 4.4-1" />
        </Svg>
    );
}

/** The two bars of the Pause button. */
export function PauseIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Rect x="6" y="4" width="4" height="16" rx="1" fill={color} />
            <Rect x="14" y="4" width="4" height="16" rx="1" fill={color} />
        </Svg>
    );
}

/** The triangle of the Resume button. */
export function PlayIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path d="M7 4.5v15L19.5 12z" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" />
        </Svg>
    );
}

/** The square of the Stop button. */
export function StopIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Rect x="5" y="5" width="14" height="14" rx="2" fill={color} />
        </Svg>
    );
}

/** The arrow that points down, after the value of a button that opens a list. */
export function ChevronDownIcon({ color }: IconProps) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M6 9l6 6 6-6" />
        </Svg>
    );
}

/** The arrow that points left, to the previous period. */
export function ChevronLeftIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M15 6l-6 6 6 6" />
        </Svg>
    );
}

/** The arrow that points right, to the next period. */
export function ChevronRightIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M9 6l6 6-6 6" />
        </Svg>
    );
}

/** The three dots, one above the other, of the button that opens the options of an item. */
export function MoreIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Circle cx="12" cy="5" r="2" fill={color} />
            <Circle cx="12" cy="12" r="2" fill={color} />
            <Circle cx="12" cy="19" r="2" fill={color} />
        </Svg>
    );
}

/** The cross of the button that closes a window. */
export function CloseIcon({ color }: IconProps) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
            <Path d="M6 6 18 18M18 6 6 18" />
        </Svg>
    );
}

/** The arrow that points up, of the button that goes back to the top. */
export function ArrowUpIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="m6 12 6-6 6 6M12 6v12" />
        </Svg>
    );
}

/** The two people of the Rooms tab. */
export function RoomsIcon({ color }: IconProps) {
    return (
        <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="9" cy="8.5" r="3.2" />
            <Path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17.5 14.2c2.2.3 3.8 2.3 3.8 4.8" />
            <Circle cx="17" cy="9.5" r="2.5" />
        </Svg>
    );
}

/** A check mark. */
export function CheckIcon({ color }: IconProps) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M5 12.5 10 17.5 19 7.5" />
        </Svg>
    );
}

/** A magnifying glass. */
export function SearchIcon({ color }: IconProps) {
    return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
            <Circle cx="10.5" cy="10.5" r="6.5" />
            <Path d="m15.5 15.5 5.5 5.5" />
        </Svg>
    );
}

/** A closed padlock. */
export function LockIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
            <Rect x="5" y="11" width="14" height="9" rx="2" />
            <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </Svg>
    );
}

/** A person with a plus. */
export function AddPersonIcon({ color }: IconProps) {
    return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
            <Circle cx="9" cy="8" r="3.5" />
            <Path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M19 6v6M16 9h6" />
        </Svg>
    );
}

/** The gear of the settings. */
export function GearIcon({ color }: IconProps) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
            <Path d="M19.31 9.91 22.07 10.4V13.6L19.31 14.09 18.65 15.68 20.25 18 18 20.25 15.68 18.65 14.09 19.31 13.6 22.07H10.4L9.91 19.31 8.32 18.65 6 20.25 3.75 18 5.35 15.68 4.69 14.09 1.93 13.6V10.4L4.69 9.91 5.35 8.32 3.75 6 6 3.75 8.32 5.35 9.91 4.69 10.4 1.93H13.6L14.09 4.69 15.68 5.35 18 3.75 20.25 6 18.65 8.32Z" />
            <Circle cx="12" cy="12" r="3" />
        </Svg>
    );
}

/** The pencil of something that can be edited. */
export function PencilIcon({ color }: IconProps) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
        </Svg>
    );
}
