import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { screenStore } from '../shared/navigation';
import { PlanScreen } from './PlanScreen';
import { sessionStore } from './state';
import { pauseSession } from './timer';

describe('the Plan screen', () => {
    it('asks for the mission before it starts, and forgets the error when the user types', async () => {
        render(<PlanScreen />);
        await userEvent.click(screen.getByRole('button', { name: 'Start Work' }));
        const mission = screen.getByRole('textbox', { name: "Today's Mission" });
        expect(mission).toHaveFocus();
        expect(screen.getByText('Enter your mission.')).toBeInTheDocument();
        await userEvent.keyboard('Write');
        expect(screen.queryByText('Enter your mission.')).toBeNull();
    });

    it('starts one hour of deep work when only the mission is filled in', async () => {
        vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList);
        screenStore.set({ screen: 'plan' });
        render(<PlanScreen />);
        await userEvent.type(screen.getByRole('textbox', { name: "Today's Mission" }), 'Write{Enter}');
        expect(screenStore.get().screen).toBe('focus');
        expect(sessionStore.get().active).toMatchObject({ currentMission: 'Write', targetTimeSeconds: 3600, category: 'deep' });
        pauseSession();
    });
});
