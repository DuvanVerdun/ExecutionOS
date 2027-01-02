import type { KeyboardEvent, RefObject } from 'react';
import { useT } from '../i18n/i18n';
import { formatTargetTime, parseHHMMToSeconds } from '../lib/durations';
import { TIME_PRESETS } from './plan';

interface TimePickerProps {
    /** The time as HH:MM. */
    targetTime: string;
    /** True when the user typed the time, instead of choosing one of the buttons. */
    isOwnTime: boolean;
    isInvalid: boolean;
    inputRef: RefObject<HTMLInputElement | null>;
    onChange: (targetTime: string, isOwnTime: boolean) => void;
    onKeyDown: (event: KeyboardEvent) => void;
}

/** Return the time that the last four digits of a text make. The digits come in from the right, like on a kitchen timer. */
function readTime(text: string): string {
    const digits = text.replace(/\D/g, '').slice(-4).padStart(4, '0');
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** Draw the choice of the focus time: a button for each preset, and a field for any other time. Only the one in use is marked. */
export function TimePicker({ targetTime, isOwnTime, isInvalid, inputRef, onChange, onKeyDown }: TimePickerProps) {
    const t = useT();

    return (
        <div className="plan-times" role="group" aria-label={t('mission.timeHeading')}>
            {TIME_PRESETS.map(/** Draw the button of a preset. */ (preset) => (
                <button
                    key={preset}
                    type="button"
                    className="plan-time"
                    aria-pressed={!isOwnTime && preset === targetTime}
                    onClick={() => { onChange(preset, false); }}
                >
                    {formatTargetTime(parseHHMMToSeconds(preset))}
                </button>
            ))}
            <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                id="plan-target-time-input"
                className={isOwnTime ? 'plan-time plan-own-time is-used' : 'plan-time plan-own-time'}
                placeholder={t('mission.timeLabel')}
                aria-label={t('mission.timeLabel')}
                aria-describedby="plan-time-error"
                aria-invalid={isInvalid ? true : undefined}
                value={isOwnTime ? targetTime : ''}
                onChange={(event) => { onChange(readTime(event.target.value), true); }}
                onKeyDown={onKeyDown}
                onSelect={/** Keep the cursor, which is hidden, at the end, where the digits come in. */ ({ currentTarget }) => {
                    const end = currentTarget.value.length;
                    if (currentTarget.selectionStart !== end) currentTarget.setSelectionRange(end, end);
                }}
            />
        </div>
    );
}
