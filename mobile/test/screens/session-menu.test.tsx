import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import DashboardScreen from '@/app/(tabs)/dashboard';
import { at } from '@/lib/arrays';
import { dashboardStore } from '@/dashboard/dashboard';

const METRICS = { frame: { x: 0, y: 0, width: 360, height: 800 }, insets: { top: 35, right: 0, bottom: 24, left: 0 } };

/** Draw the Dashboard with two sessions, each on its own day. */
async function renderDashboard(): Promise<void> {
    dashboardStore.update({
        surface: 'data',
        isLoading: false,
        data: {
            period: { startDate: '2026-12-28', endDate: '2027-01-03' },
            summary: { totalTimeSeconds: 7200, totalSessions: 2, daysWorked: 2, averageDayTimeSeconds: 3600 },
            trend: []
        },
        sessions: ['2027-01-02T12:00:00Z', '2027-01-01T12:00:00Z'].map((date, index) => ({
            id: `s${index}`,
            mission: `Mission ${index}`,
            date: new Date(date),
            targetTimeSeconds: 3600,
            actualTimeSeconds: 3600,
            percentageCompleted: 100
        }))
    });
    await render(<SafeAreaProvider initialMetrics={METRICS}><DashboardScreen /></SafeAreaProvider>);
}

/** Return the button that opens the menu of a session. */
function menuButton(index: number) {
    return at(screen.getAllByRole('button', { name: 'Session options' }), index);
}

describe('the menu of a session on the Dashboard', () => {
    it('is in the content of the list, over the days after it', async () => {
        await renderDashboard();
        await fireEvent.press(menuButton(0));
        let parent = screen.getByText('Edit Mission').parent;
        const layers: unknown[] = [];
        while (parent) {
            layers.push(StyleSheet.flatten(parent.props.style)?.zIndex);
            parent = parent.parent;
        }
        expect(layers.filter((layer) => layer === 1)).toHaveLength(2);
    });

    it('closes from its button, and from a touch outside it', async () => {
        await renderDashboard();
        await fireEvent.press(menuButton(0));
        expect(menuButton(0)).toBeExpanded();
        await fireEvent.press(menuButton(0));
        expect(menuButton(0)).toBeCollapsed();
        await fireEvent.press(menuButton(0));
        await fireEvent(screen.getByText('Mission 1'), 'touchEnd');
        expect(menuButton(0)).toBeCollapsed();
    });

    it('moves to the session whose button is pressed', async () => {
        await renderDashboard();
        await fireEvent.press(menuButton(0));
        await fireEvent.press(menuButton(1));
        expect(menuButton(0)).toBeCollapsed();
        expect(menuButton(1)).toBeExpanded();
        expect(screen.getAllByText('Edit Mission')).toHaveLength(1);
    });
});
