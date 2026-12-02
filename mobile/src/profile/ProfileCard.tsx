import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { CheckIcon, GearIcon, MoreIcon } from '@/components/icons';
import { useT } from '@/i18n/i18n';
import { formatTimeAgo } from '@/lib/dates';
import { workedSeconds } from '@/rooms/live-session';
import { colors, fonts } from '@/theme';
import type { MemberState } from '@/types/rooms';
import type { Profile } from '@/types/social';
import { blockViewedProfile, followViewedProfile, liveSessionOf, unfollowViewedProfile } from './profile';
import { closeSettings, openSettings } from './settings/settings';

interface ProfileCardProps {
    profile: Profile;
    isBusy: boolean;
    /** True while the settings show under the card. */
    isSettingsOpen: boolean;
    /** The seconds since the profile came from the server. */
    secondsSinceAnswer: number;
    now: number;
}

/** Return the text that says what the user is doing: working, paused, or when they were last active. */
function useStatusText(profile: Profile, now: number): string | null {
    const t = useT();
    const data = profile.data;
    if (data === null) return null;
    if (data.live.state === 'working') return t('profile.statusWorking');
    if (data.live.state === 'paused') return t('profile.statusPaused');
    return data.last_activity_at === null ? t('profile.noActivity') : t('profile.activeAgo', { time: formatTimeAgo(data.last_activity_at, now) });
}

/** Draw the button that follows the user, or the state the follow is in. The user's own card has none. */
function FollowControl({ profile, isBusy }: { profile: Profile; isBusy: boolean }) {
    const t = useT();
    if (profile.relation === 'self') return null;
    if (profile.relation === 'following') {
        return (
            <View accessibilityRole="text" style={styles.followState}>
                <CheckIcon color={colors.reward} />
                <Text style={styles.followStateText}>{t('profile.followingButton')}</Text>
            </View>
        );
    }
    if (profile.relation === 'requested') {
        return <Text style={styles.followRequested}>{t('profile.requestSent')}</Text>;
    }
    const label = profile.is_private ? t('profile.requestFollow') : profile.follows_you ? t('profile.followBack') : t('profile.follow');
    return <Button disabled={isBusy} label={label} tone="light" onPress={() => { void followViewedProfile(); }} />;
}

/** Draw the menu of someone else's profile: stop following, or take back the request, and block. */
function ProfileMenu({ profile, isBusy }: { profile: Profile; isBusy: boolean }) {
    const t = useT();
    return (
        <DropdownMenu icon={<MoreIcon color={colors.text} />} label="profile.openMenu">
            {(close) => (
                <>
                    {profile.relation !== 'none' && (
                        <MenuItem
                            label={profile.relation === 'following' ? t('profile.unfollow') : t('profile.cancelRequest')}
                            onPress={() => { close(); if (!isBusy) void unfollowViewedProfile(); }}
                        />
                    )}
                    <MenuItem label={t('profile.block')} tone="danger" onPress={() => { close(); if (!isBusy) void blockViewedProfile(); }} />
                </>
            )}
        </DropdownMenu>
    );
}

/** Draw the card of a profile: the avatar, the username, what the user is doing, the counts, and the way to follow. The user's own card has the button of the settings. */
export function ProfileCard({ profile, isBusy, isSettingsOpen, secondsSinceAnswer, now }: ProfileCardProps) {
    const t = useT();
    const status = useStatusText(profile, now);
    const live = profile.data?.live ?? null;
    const state: MemberState = live?.state ?? 'not_working';
    const session = live === null ? null : liveSessionOf(live);
    const percentage = session === null ? 0 : workedSeconds(session, state, secondsSinceAnswer) / session.target_time_seconds * 100;
    return (
        <View accessibilityLabel={profile.username} style={styles.card}>
            <View style={styles.menu}>
                {profile.relation === 'self' ? (
                    <Pressable
                        accessibilityLabel={t('profile.settings')}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSettingsOpen }}
                        style={[styles.settingsButton, isSettingsOpen && styles.settingsButtonOpen]}
                        onPress={isSettingsOpen ? closeSettings : openSettings}
                    >
                        <GearIcon color={isSettingsOpen ? colors.white : colors.text} />
                    </Pressable>
                ) : <ProfileMenu isBusy={isBusy} profile={profile} />}
            </View>
            <Avatar percentage={percentage} size="large" state={state} username={profile.username} />
            <View style={styles.identity}>
                <Text style={styles.name}>{profile.username}</Text>
                {profile.follows_you && <Text style={styles.pill}>{t('profile.followsYou')}</Text>}
                {status !== null && (
                    <View style={styles.status}>
                        <View style={[styles.dot, state !== 'not_working' && styles.dotActive]} />
                        <Text style={styles.statusText}>{status}</Text>
                    </View>
                )}
            </View>
            <View style={styles.counts}>
                <Text style={styles.count}><Text style={styles.countValue}>{profile.followers_count}</Text>{` ${t('profile.followers')}`}</Text>
                <Text style={styles.count}><Text style={styles.countValue}>{profile.following_count}</Text>{` ${t('profile.following')}`}</Text>
            </View>
            <FollowControl isBusy={isBusy} profile={profile} />
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        alignItems: 'center',
        gap: 16,
        padding: 24,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    menu: {
        alignSelf: 'flex-end'
    },
    settingsButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 22,
        backgroundColor: colors.surface
    },
    settingsButtonOpen: {
        backgroundColor: colors.surfaceSelected
    },
    identity: {
        alignItems: 'center',
        gap: 8
    },
    name: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    pill: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
        backgroundColor: colors.border,
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 13,
        overflow: 'hidden'
    },
    status: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.border
    },
    dotActive: {
        backgroundColor: colors.reward
    },
    statusText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    counts: {
        flexDirection: 'row',
        gap: 24
    },
    count: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    countValue: {
        color: colors.white,
        fontFamily: fonts.bold
    },
    followState: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    followStateText: {
        color: colors.reward,
        fontFamily: fonts.semibold,
        fontSize: 18
    },
    followRequested: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 18
    }
});
