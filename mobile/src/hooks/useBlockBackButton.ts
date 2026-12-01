import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/** Make the Android back button do nothing while the screen shows. Focus and Review leave only through their own buttons, so work is never left running behind another screen. */
export function useBlockBackButton(): void {
    useFocusEffect(useCallback(() => {
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => { subscription.remove(); };
    }, []));
}
