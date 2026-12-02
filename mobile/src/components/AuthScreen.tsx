import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '@/lib/store';
import { pendingJoinStore } from '@/rooms/join';
import { colors, fonts } from '@/theme';
import { InviteCard } from './InviteCard';
import { LanguageToggle } from './LanguageToggle';

/** Draw what Login and Register share: the wordmark, the language switch, a card with a title, and the invitation of a room link when the user came with one. */
export function AuthScreen({ title, children }: { title: string; children: ReactNode }) {
    const { token } = useStore(pendingJoinStore);
    return (
        <SafeAreaView style={styles.screen}>
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <View style={styles.header}>
                        <Text style={styles.wordmark}>ExecutionOS</Text>
                        <LanguageToggle />
                    </View>
                    {token !== null && <InviteCard />}
                    <View style={styles.card}>
                        <Text style={styles.title}>{title}</Text>
                        {children}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.page
    },
    content: {
        flexGrow: 1,
        gap: 40,
        padding: 16
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12
    },
    wordmark: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    card: {
        gap: 24,
        padding: 24,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 28,
        textAlign: 'center'
    }
});
