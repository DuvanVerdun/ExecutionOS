import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '@/theme';

/** Draw a screen that only has its title. */
export function ScreenTitle({ title }: { title: string }) {
    return (
        <SafeAreaView style={styles.screen}>
            <Text style={styles.title}>{title}</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        padding: 24,
        backgroundColor: colors.page
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 32
    }
});
