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

/** The pencil of something that can be edited. */
export function PencilIcon({ color }: IconProps) {
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
        </Svg>
    );
}

/** The gear of the Settings tab. */
export function SettingsIcon({ color }: IconProps) {
    return (
        <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <Circle cx="12" cy="12" r="3" />
        </Svg>
    );
}

/** The globe of the language card in Settings. */
export function LanguageIcon({ color }: IconProps) {
    return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="12" cy="12" r="9" />
            <Path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </Svg>
    );
}
