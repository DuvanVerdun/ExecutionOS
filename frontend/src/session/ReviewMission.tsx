import { useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useT } from '../i18n/i18n';
import { PencilIcon } from '../shared/PencilIcon';

interface ReviewMissionProps {
    mission: string;
    disabled: boolean;
    /** Called with what the user wrote, when they leave the field. */
    onChange: (value: string) => void;
}

/** Draw the mission of the reviewed session, which is edited in place. Enter or leaving the field keeps the change, and Escape drops it. */
export function ReviewMission({ mission, disabled, onChange }: ReviewMissionProps) {
    const t = useT();
    const [draft, setDraft] = useState<string | null>(null);
    const value = draft ?? mission;

    /** Leave the field on Enter and Escape. Escape drops the draft first, so leaving finds nothing to keep. */
    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
        if (event.nativeEvent.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.preventDefault();
        if (event.key === 'Escape') flushSync(() => { setDraft(null); });
        event.currentTarget.blur();
    }

    /** Hand over the draft, if there is one. */
    function handleBlur(): void {
        if (draft === null) return;
        setDraft(null);
        onChange(draft);
    }

    return (
        <div className="review-mission">
            <div className="review-mission-field" data-mission={value} data-shared="mission">
                <textarea
                    id="review-mission-input" rows={1} maxLength={50} autoComplete="off" aria-label={t('session.edit')}
                    disabled={disabled}
                    value={value}
                    onChange={(event) => { setDraft(event.target.value.replace(/\n/g, ' ')); }}
                    onKeyDown={handleKeyDown}
                    onBlur={handleBlur}
                ></textarea>
            </div>
            <label className="review-mission-pencil review-enters" htmlFor="review-mission-input"><PencilIcon /></label>
        </div>
    );
}
