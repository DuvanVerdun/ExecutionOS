import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View, type MeasureInWindowOnSuccessCallback, type ViewProps } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DropdownMenu } from '@/components/DropdownMenu';
import { ScreenFrame } from '@/header/ScreenFrame';

const STATUS_BAR = 35;
const METRICS = { frame: { x: 0, y: 0, width: 360, height: 800 }, insets: { top: STATUS_BAR, right: 0, bottom: 24, left: 0 } };

/** Where the button is on the phone, from its top. */
const BUTTON = { x: 300, y: 400, width: 44, height: 44 };
const GAP = 8;

/** Measure the views as a phone does, from a point that is `origin` under its top. */
function measureFrom(origin: number): void {
    jest.spyOn(View.prototype, 'measureInWindow').mockImplementation(function (this: { props: ViewProps }, callback) {
        const box = this.props.accessibilityRole === 'button' ? BUTTON : METRICS.frame;
        (callback as MeasureInWindowOnSuccessCallback)(box.x, box.y - origin, box.width, box.height);
    });
}

describe('a dropdown menu', () => {
    it.each([
        ['the installed app, which measures from the top of the phone', 0],
        ['Expo Go, which measures from under the status bar', STATUS_BAR]
    ])('opens right under its button in %s', async (_app, origin) => {
        measureFrom(origin);
        await render(
            <SafeAreaProvider initialMetrics={METRICS}>
                <ScreenFrame tab="dashboard">
                    <DropdownMenu icon={<View />} label="session.openMenu">{() => <Text>Item</Text>}</DropdownMenu>
                </ScreenFrame>
            </SafeAreaProvider>
        );
        await fireEvent.press(screen.getByRole('button', { name: 'Session options' }));
        const menu = screen.getByText('Item', { includeHiddenElements: true }).parent;
        expect(StyleSheet.flatten(menu?.props.style)).toMatchObject({ top: BUTTON.y + BUTTON.height + GAP });
    });
});
