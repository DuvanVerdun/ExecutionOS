import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { MissionCard } from '@/session/MissionCard';
import { createPlaces } from '@/session/places';
import { TimeInput } from '@/session/TimeInput';

describe('the time field', () => {
    it.each([
        ['00:00', '00002', '00:02'],
        ['00:02', '00025', '00:25'],
        ['00:25', '002', '00:02']
    ])('turns %s and the keys %s into %s, like a kitchen timer', async (value, keys, expected) => {
        const onChange = jest.fn();
        await render(<TimeInput isUsed isInvalid={false} label="Time" value={value} onChange={onChange} />);
        await fireEvent.changeText(screen.getByDisplayValue(value.replace(':', '')), keys);
        expect(onChange).toHaveBeenCalledWith(expected);
    });
});

/** Draw the card of a plan, and return what it calls. */
async function renderCard(props: Partial<ComponentProps<typeof MissionCard>> = {}) {
    const calls = { onCategoryChange: jest.fn(), onMissionChange: jest.fn(), onStart: jest.fn(), onTargetTimeChange: jest.fn() };
    await render(<MissionCard error={null} mission="" targetTime="01:00" isOwnTime={false} category="deep" places={createPlaces()} {...calls} {...props} />);
    return calls;
}

describe('the mission card', () => {
    it('shows the error in its field, changes the category with one button, and starts', async () => {
        const { onCategoryChange, onStart } = await renderCard({ error: { field: 'mission', message: 'Enter your mission.' } });
        expect(screen.getByText('Enter your mission.')).toBeOnTheScreen();
        await fireEvent.press(screen.getByRole('button', { name: 'Category: Deep' }));
        expect(onCategoryChange).toHaveBeenCalledWith('shallow');
        await fireEvent.press(screen.getByRole('button', { name: 'Start Work' }));
        expect(onStart).toHaveBeenCalled();
    });

    it('marks the time in use, and sets another one with a button', async () => {
        const { onTargetTimeChange } = await renderCard();
        expect(screen.getByRole('button', { name: '1h' })).toBeSelected();
        expect(screen.getByRole('button', { name: '2h' })).not.toBeSelected();
        await fireEvent.press(screen.getByRole('button', { name: '1h 30m' }));
        expect(onTargetTimeChange).toHaveBeenCalledWith('01:30', false);
    });

    it('marks no button while the time is a typed one', async () => {
        await renderCard({ targetTime: '01:00', isOwnTime: true });
        expect(screen.getByRole('button', { name: '1h' })).not.toBeSelected();
        expect(screen.getByText('01:00')).toBeOnTheScreen();
    });
});
