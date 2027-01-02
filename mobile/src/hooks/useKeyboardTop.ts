import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/** Return where the keyboard of the phone starts in the window, or null while it is closed. */
export function useKeyboardTop(): number | null {
    const [top, setTop] = useState<number | null>(() => Keyboard.metrics()?.screenY ?? null);

    useEffect(() => {
        const subscriptions = [
            Keyboard.addListener('keyboardDidShow', (event) => { setTop(event.endCoordinates.screenY); }),
            Keyboard.addListener('keyboardDidHide', () => { setTop(null); })
        ];
        return () => { subscriptions.forEach((subscription) => { subscription.remove(); }); };
    }, []);

    return top;
}
