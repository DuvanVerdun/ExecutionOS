import { fireEvent, render, screen } from '@testing-library/react-native';
import { StatusBar, StyleSheet, Text, View, type MeasureInWindowOnSuccessCallback } from 'react-native';
import { DropdownMenu } from '@/components/DropdownMenu';

const BUTTON = { x: 300, y: 400, width: 44, height: 44 };
const GAP = 8;

describe('a dropdown menu', () => {
    it('opens right under its button, whatever the height of the status bar', async () => {
        jest.replaceProperty(StatusBar, 'currentHeight', 40);
        await render(<DropdownMenu icon={<View />} label="session.openMenu">{() => <Text>Item</Text>}</DropdownMenu>);
        jest.spyOn(View.prototype, 'measureInWindow').mockImplementation((callback) => { (callback as MeasureInWindowOnSuccessCallback)(BUTTON.x, BUTTON.y, BUTTON.width, BUTTON.height); });
        await fireEvent.press(screen.getByRole('button'));
        const menu = screen.getByText('Item', { includeHiddenElements: true }).parent;
        expect(StyleSheet.flatten(menu?.props.style)).toMatchObject({ top: BUTTON.y + BUTTON.height + GAP });
    });
});
