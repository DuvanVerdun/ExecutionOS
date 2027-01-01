import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen';
import { Flame } from '@/streak/Flame';
import { colors, fonts } from '@/theme';
import { getAuthLayout } from './layout';

/** The size of the flame while the form is empty. It is whole when the form is complete. */
const EMPTY_FLAME_SIZE = 0.76;

const MAX_FLAME_HEIGHT = 340;
const FLAME_BESIDE_TITLE_HEIGHT = 64;

interface AuthScreenProps {
    title: string;
    /** How much of the form is filled in, from 0 to 1. The flame grows with it. */
    progress: number;
    /** True while the form is sent. The flame hops. */
    isSubmitting: boolean;
    /** The way to the other screen. It leaves while the keyboard is open. */
    footer: ReactNode;
    /** The form. */
    children: ReactNode;
}

/** Draw what Login and Register share: the wordmark, the language switch, the flame and the title. They fit the height that the keyboard leaves. */
export function AuthScreen({ title, progress, isSubmitting, footer, children }: AuthScreenProps) {
    const isKeyboardOpen = useKeyboardOpen();
    const [height, setHeight] = useState(0);
    const [formHeight, setFormHeight] = useState(0);
    const { flame, hasHeader, flameRoom } = getAuthLayout(height, formHeight, isKeyboardOpen);
    const isBeside = flame === 'beside';
    const isMeasured = height > 0 && formHeight > 0;

    return (
        <SafeAreaView style={styles.screen}>
            <KeyboardAvoidingView behavior="padding" style={styles.screen}>
                <ScrollView
                    contentContainerStyle={[styles.content, !isMeasured && styles.hidden]} keyboardShouldPersistTaps="handled"
                    onLayout={(event) => { setHeight(event.nativeEvent.layout.height); }}
                >
                    {hasHeader && (
                        <View style={styles.header}>
                            <Text style={styles.wordmark}>ExecutionOS</Text>
                            <LanguageToggle />
                        </View>
                    )}
                    <View style={[styles.hero, isBeside && styles.heroBeside]}>
                        <View style={!isBeside && [styles.flameRoom, { height: flameRoom }]}>
                            <Flame
                                size={EMPTY_FLAME_SIZE + progress * (1 - EMPTY_FLAME_SIZE)}
                                height={isBeside ? FLAME_BESIDE_TITLE_HEIGHT : Math.min(MAX_FLAME_HEIGHT, flameRoom)}
                                hops={isSubmitting ? 'repeat' : 'none'}
                            />
                        </View>
                        <Text
                            accessibilityRole="header" adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1}
                            style={[styles.title, isBeside && styles.titleBeside]}
                        >
                            {title}
                        </Text>
                    </View>
                    <View style={styles.form} onLayout={(event) => { setFormHeight(event.nativeEvent.layout.height); }}>
                        {children}
                        {!isKeyboardOpen && footer}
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
        alignSelf: 'center',
        width: '100%',
        maxWidth: 528,
        paddingHorizontal: 24,
        paddingBottom: 16
    },
    hidden: {
        opacity: 0
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 56,
        marginTop: 8
    },
    wordmark: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    hero: {
        alignItems: 'center',
        gap: 20,
        marginTop: 12,
        marginBottom: 20
    },
    heroBeside: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 12
    },
    flameRoom: {
        justifyContent: 'center'
    },
    title: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 34,
        lineHeight: 39
    },
    titleBeside: {
        flex: 1,
        fontSize: 30,
        lineHeight: 36,
        textAlign: 'right'
    },
    form: {
        gap: 12
    }
});
