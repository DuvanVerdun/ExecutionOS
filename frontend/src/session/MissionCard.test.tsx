import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MissionCard } from './MissionCard';
import type { SessionCategory } from '../types/session';
import type { MissionValidationError } from './plan';

/** A small page that holds the mission card's state, the way the real screens do. */
function Harness({ error = null, onStart = vi.fn() }: { error?: MissionValidationError | null; onStart?: () => void }) {
    const [mission, setMission] = useState('');
    const [targetTime, setTargetTime] = useState('01:00');
    const [isOwnTime, setIsOwnTime] = useState(false);
    const [category, setCategory] = useState<SessionCategory>('deep');
    const missionRef = useRef<HTMLTextAreaElement>(null);
    const timeRef = useRef<HTMLInputElement>(null);
    return (
        <MissionCard
            mission={mission} targetTime={targetTime} isOwnTime={isOwnTime} category={category} error={error}
            missionInputRef={missionRef} targetTimeInputRef={timeRef}
            onMissionChange={setMission} onCategoryChange={setCategory} onStart={onStart}
            onTargetTimeChange={(value, isOwn) => { setTargetTime(value); setIsOwnTime(isOwn); }}
        />
    );
}

/** Find the focus time box. */
function timeBox(): HTMLInputElement {
    const input = document.querySelector<HTMLInputElement>('#plan-target-time-input');
    if (!input) throw new Error('The focus time box is missing.');
    return input;
}

describe('MissionCard focus time', () => {
    it('starts on one hour, and a button sets another time', async () => {
        render(<Harness />);
        expect(screen.getByRole('button', { name: '1h', pressed: true })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: '1h 30m' }));
        expect(screen.getByRole('button', { name: '1h 30m', pressed: true })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '1h', pressed: false })).toBeInTheDocument();
    });

    it.each([
        ['5', '00:05'],
        ['45', '00:45'],
        ['100', '01:00'],
        ['1000', '10:00'],
        ['01302', '13:02'],
        ['130{Backspace}', '00:13'],
        ['1a2', '00:12']
    ])('turns the keys %s into %s, like a kitchen timer', async (keys, expected) => {
        render(<Harness />);
        await userEvent.click(timeBox());
        await userEvent.keyboard(keys);
        expect(timeBox()).toHaveValue(expected);
        expect(screen.queryByRole('button', { pressed: true })).toBeNull();
    });

    it('empties the time box when a button sets the time', async () => {
        render(<Harness />);
        await userEvent.type(timeBox(), '45');
        await userEvent.click(screen.getByRole('button', { name: '2h' }));
        expect(timeBox()).toHaveValue('');
    });
});

describe('MissionCard', () => {
    it('limits the mission to 50 characters in the box', () => {
        render(<Harness />);
        expect(document.getElementById('plan-mission-input')).toHaveAttribute('maxlength', '50');
    });

    it('shows a mission error in the mission box and marks it invalid', () => {
        render(<Harness error={{ field: 'mission', message: 'Enter your mission.' }} />);
        expect(screen.getByText('Enter your mission.')).toHaveAttribute('id', 'plan-mission-error');
        expect(document.getElementById('plan-mission-input')).toHaveAttribute('aria-invalid', 'true');
        expect(document.getElementById('plan-target-time-input')).not.toHaveAttribute('aria-invalid');
    });

    it('shows a time error under the time box only', () => {
        render(<Harness error={{ field: 'targetTime', message: 'Choose a focus time greater than zero.' }} />);
        expect(screen.getByText('Choose a focus time greater than zero.')).toHaveAttribute('id', 'plan-time-error');
        expect(document.getElementById('plan-mission-error')).toBeEmptyDOMElement();
    });

    it('changes the category with one button', async () => {
        render(<Harness />);
        await userEvent.click(screen.getByRole('button', { name: 'Category: Deep' }));
        expect(screen.getByRole('button', { name: 'Category: Shallow' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Category: Shallow' }));
        expect(screen.getByRole('button', { name: 'Category: Deep' })).toBeInTheDocument();
    });

    it('starts on Enter, without a new line in the mission', async () => {
        const onStart = vi.fn();
        render(<Harness onStart={onStart} />);
        await userEvent.type(screen.getByRole('textbox', { name: "Today's Mission" }), 'Write{Enter}');
        expect(onStart).toHaveBeenCalledOnce();
        expect(screen.getByDisplayValue('Write')).toBeInTheDocument();
    });

    it('calls onStart when Start Work is clicked', async () => {
        const onStart = vi.fn();
        render(<Harness onStart={onStart} />);
        await userEvent.click(screen.getByRole('button', { name: 'Start Work' }));
        expect(onStart).toHaveBeenCalledOnce();
    });
});
