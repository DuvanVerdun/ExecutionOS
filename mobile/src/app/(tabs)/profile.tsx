import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AppState, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Pulse } from '@/components/Pulse';
import { useNow } from '@/hooks/useNow';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { FollowingList } from '@/profile/FollowingList';
import { enterProfileScreen, leaveProfileScreen, loadProfile, openOwnProfile, pollProfileScreen } from '@/profile/profile';
import { ProfileCard } from '@/profile/ProfileCard';
import { LockedProfile, ProfileData } from '@/profile/ProfileData';
import { SettingsPanel } from '@/profile/settings/SettingsPanel';
import { profileStore } from '@/profile/state';
import { colors, fonts } from '@/theme';

/** Draw a message that takes the place of the profile, with the button that follows from it. */
function ProfileMessage({ text, buttonLabel, onClick }: { text: string; buttonLabel: string; onClick: () => void }) {
    return (
        <View accessibilityRole="alert" style={styles.message}>
            <Text style={styles.messageText}>{text}</Text>
            <Button label={buttonLabel} tone="quiet" onPress={onClick} />
        </View>
    );
}

/** Draw placeholders where the data of a profile will be. */
function DataSkeleton() {
    return (
        <View style={styles.skeletons}>
            <Pulse style={[styles.skeleton, styles.skeletonStreak]} />
            <Pulse style={[styles.skeleton, styles.skeletonHeatmap]} />
            <Pulse style={[styles.skeleton, styles.skeletonStats]} />
        </View>
    );
}

/** Draw the Profile screen: the card and the data of one profile, the people the user follows, and the settings of the account. */
export default function ProfileScreen() {
    const t = useT();
    const { view, profile, receivedAt, isBusy, panel, viewing } = useStore(profileStore);
    const scrollRef = useRef<ScrollViewInstance>(null);
    const isCounting = profile?.data?.live.state === 'working';
    const showsSettings = view === 'ready' && panel === 'settings' && profile?.relation === 'self';
    const now = useNow(isCounting);

    useFocusEffect(useCallback(() => {
        void enterProfileScreen();
        return leaveProfileScreen;
    }, []));

    useEffect(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [viewing]);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', /** Refresh the profile and the list as soon as the app comes back. */ (state) => {
            if (state === 'active') void pollProfileScreen();
        });
        return () => { subscription.remove(); };
    }, []);

    return (
        <SafeAreaView edges={['top']} style={styles.screen}>
            <AppHeader />
            <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                {view === 'loading' && (
                    <View accessibilityLabel={t('profile.loading')} accessibilityRole="progressbar" style={styles.skeletons}>
                        <Pulse style={[styles.skeleton, styles.skeletonCard]} />
                        <DataSkeleton />
                    </View>
                )}
                {view === 'ready' && profile !== null && (
                    <>
                        <ProfileCard isBusy={isBusy} isSettingsOpen={showsSettings} now={now} profile={profile} secondsSinceAnswer={Math.max(0, now - receivedAt) / 1000} />
                        {showsSettings && <SettingsPanel />}
                        {!showsSettings && profile.data !== null && <ProfileData data={profile.data} />}
                        {!showsSettings && profile.data === null && profile.relation === 'following' && <DataSkeleton />}
                        {!showsSettings && profile.data === null && profile.relation !== 'following' && (
                            <LockedProfile isPrivate={profile.is_private} isRequested={profile.relation === 'requested'} username={profile.username} />
                        )}
                    </>
                )}
                {view === 'error' && <ProfileMessage buttonLabel={t('common.retry')} text={t('profile.error')} onClick={() => { void loadProfile(); }} />}
                {view === 'notFound' && <ProfileMessage buttonLabel={t('profile.goToMine')} text={t('profile.notFound')} onClick={() => { void openOwnProfile(); }} />}
                {!showsSettings && <FollowingList />}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.page
    },
    content: {
        gap: 16,
        padding: 16,
        paddingBottom: 32
    },
    message: {
        gap: 16,
        paddingVertical: 32
    },
    messageText: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 22,
        lineHeight: 28,
        textAlign: 'center'
    },
    skeletons: {
        gap: 16
    },
    skeleton: {
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    skeletonCard: {
        height: 360
    },
    skeletonStreak: {
        height: 140
    },
    skeletonHeatmap: {
        height: 220
    },
    skeletonStats: {
        height: 240
    }
});
