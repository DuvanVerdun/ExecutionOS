import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Keyboard, type KeyboardEventName } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationBar, type TabName } from '@/header/NavigationBar';

const METRICS = { frame: { x: 0, y: 0, width: 360, height: 800 }, insets: { top: 24, right: 0, bottom: 24, left: 0 } };

/** Draw the navigation bar of a screen, on a phone. */
async function renderBar(current: TabName): Promise<void> {
    await render(
        <SafeAreaProvider initialMetrics={METRICS}>
            <NavigationBar current={current} />
        </SafeAreaProvider>
    );
}

describe('the navigation bar', () => {
    it('marks the screen that shows', async () => {
        await renderBar('settings');
        expect(screen.getByRole('tab', { name: 'Settings' })).toBeSelected();
        expect(screen.getByRole('tab', { name: 'Plan' })).not.toBeSelected();
    });

    it('opens another screen, and does nothing for the one that shows', async () => {
        await renderBar('plan');
        await fireEvent.press(screen.getByRole('tab', { name: 'Plan' }));
        expect(router.navigate).not.toHaveBeenCalled();
        await fireEvent.press(screen.getByRole('tab', { name: 'Dashboard' }));
        expect(router.navigate).toHaveBeenCalledWith('/dashboard');
    });

    it('hides while the keyboard is open', async () => {
        const listeners = new Map<KeyboardEventName, () => void>();
        jest.spyOn(Keyboard, 'addListener').mockImplementation((name, listener) => {
            listeners.set(name, listener as () => void);
            return { remove: jest.fn() } as unknown as ReturnType<typeof Keyboard.addListener>;
        });
        await renderBar('plan');
        await act(() => { listeners.get('keyboardDidShow')?.(); });
        expect(screen.queryByRole('tab', { name: 'Plan' })).toBeNull();
        await act(() => { listeners.get('keyboardDidHide')?.(); });
        expect(screen.getByRole('tab', { name: 'Plan' })).toBeSelected();
    });
});
