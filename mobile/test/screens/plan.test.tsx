import { fireEvent, render, screen } from '@testing-library/react-native';
import { MissionCard } from '@/components/MissionCard';
import { TimeInput } from '@/components/TimeInput';

describe('the time field', () => {
    it.each([
        ['00:00', '00002', '00:02'],
        ['00:02', '00025', '00:25'],
        ['00:25', '002', '00:02']
    ])('turns %s and the keys %s into %s, like a kitchen timer', async (value, keys, expected) => {
        const onChange = jest.fn();
        await render(<TimeInput isInvalid={false} label="Time" value={value} onChange={onChange} />);
        await fireEvent.changeText(screen.getByDisplayValue(value.replace(':', '')), keys);
        expect(onChange).toHaveBeenCalledWith(expected);
    });
});

describe('the mission card', () => {
    it('shows the error under its field and starts on the button', async () => {
        const onStart = jest.fn();
        await render(
            <MissionCard
                error={{ field: 'mission', message: 'Enter your mission.' }} mission="" targetTime="00:00"
                onMissionChange={jest.fn()} onStart={onStart} onTargetTimeChange={jest.fn()}
            />
        );
        expect(screen.getByText('Enter your mission.')).toBeOnTheScreen();
        await fireEvent.press(screen.getByRole('button'));
        expect(onStart).toHaveBeenCalled();
    });
});
