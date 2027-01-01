import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/** Return whether the keyboard of the phone is open. */
export function useKeyboardOpen(): boolean {
    const [isOpen, setIsOpen] = useState(() => Keyboard.isVisible());

    useEffect(() => {
        const subscriptions = [
            Keyboard.addListener('keyboardDidShow', () => { setIsOpen(true); }),
            Keyboard.addListener('keyboardDidHide', () => { setIsOpen(false); })
        ];
        return () => { subscriptions.forEach((subscription) => { subscription.remove(); }); };
    }, []);

    return isOpen;
}
