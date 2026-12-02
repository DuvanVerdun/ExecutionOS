import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { AddPersonIcon, CheckIcon, CloseIcon, LockIcon, SearchIcon } from '@/components/icons';
import { LiveSessionCard } from '@/components/LiveSessionCard';
import { Pulse } from '@/components/Pulse';
import { useNow } from '@/hooks/useNow';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { workedSeconds } from '@/rooms/live-session';
import { colors, fonts } from '@/theme';
import type { FollowingEntry, SearchUser } from '@/types/social';
import { answerFollowRequest, clearSearch, followFromSearch, liveSessionOf, loadFollowing, openProfile, setSearchQuery } from './profile';
import { followingStore, profileStore, searchStore } from './state';

/** Draw the row of a person the user follows. Touching it opens their profile, and holding it shows their session when they are working. */
function FollowingRow({ entry, isSelected, secondsSinceAnswer }: { entry: FollowingEntry; isSelected: boolean; secondsSinceAnswer: number }) {
    const [isCardOpen, setIsCardOpen] = useState(false);
    const session = liveSessionOf(entry.live);
    const worked = session ? workedSeconds(session, entry.live.state, secondsSinceAnswer) : 0;
    const percentage = session ? worked / session.target_time_seconds * 100 : 0;
    return (
        <View style={styles.rowGroup}>
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={[styles.row, isSelected && styles.rowSelected]}
                onLongPress={session ? () => { setIsCardOpen(!isCardOpen); } : undefined}
                onPress={() => { void openProfile(entry.username); }}
            >
                <Avatar percentage={percentage} size="small" state={entry.live.state} username={entry.username} />
                <Text numberOfLines={1} style={styles.name}>{entry.username}</Text>
                <Text style={styles.streak}>{`🔥 ${entry.streak}`}</Text>
            </Pressable>
            {session && isCardOpen && <LiveSessionCard session={session} worked={worked} />}
        </View>
    );
}

/** Draw a request that someone sent, with the buttons to accept it or decline it. */
function RequestRow({ username, isBusy }: { username: string; isBusy: boolean }) {
    const t = useT();
    return (
        <View style={styles.row}>
            <Avatar size="small" username={username} />
            <Text numberOfLines={1} style={styles.name}>{username}</Text>
            <Pressable
                accessibilityLabel={t('following.accept', { username })}
                accessibilityRole="button"
                disabled={isBusy}
                style={[styles.roundButton, styles.accept]}
                onPress={() => { void answerFollowRequest(username, true); }}
            >
                <CheckIcon color={colors.page} />
            </Pressable>
            <Pressable
                accessibilityLabel={t('following.decline', { username })}
                accessibilityRole="button"
                disabled={isBusy}
                style={styles.roundButton}
                onPress={() => { void answerFollowRequest(username, false); }}
            >
                <CloseIcon color={colors.text} />
            </Pressable>
        </View>
    );
}

/** Draw the row of a user the search found, with the button to follow them or the state of the follow. */
function SearchRow({ user, isPending }: { user: SearchUser; isPending: boolean }) {
    const t = useT();
    const canFollow = user.relation === 'none';
    const label = canFollow
        ? (user.is_private ? t('following.request') : t('following.follow'))
        : (user.relation === 'following' ? t('following.followingNow') : t('following.requested'));
    return (
        <View style={styles.row}>
            <Pressable accessibilityRole="button" style={styles.result} onPress={() => { void openProfile(user.username); }}>
                <Avatar size="small" username={user.username} />
                <Text numberOfLines={1} style={styles.name}>{user.username}</Text>
                {user.is_private && <LockIcon color={colors.text} />}
            </Pressable>
            {canFollow ? (
                <Button disabled={isPending} label={label} tone="light" onPress={() => { void followFromSearch(user.username); }} />
            ) : <Text style={styles.state}>{label}</Text>}
        </View>
    );
}

/** Draw a message in the middle of the list, with an optional icon. */
function ListMessage({ title, text, showIcon = false, children }: { title: string; text?: string; showIcon?: boolean; children?: ReactNode }) {
    return (
        <View style={styles.message}>
            {showIcon && <AddPersonIcon color={colors.text} />}
            <Text style={styles.messageTitle}>{title}</Text>
            {text !== undefined && <Text style={styles.messageText}>{text}</Text>}
            {children}
        </View>
    );
}

/** Draw placeholder rows while a list loads. */
function ListSkeleton({ rows }: { rows: number }) {
    const t = useT();
    return (
        <View accessibilityLabel={t('following.loading')} accessibilityRole="progressbar" style={styles.rows}>
            {Array.from({ length: rows }, /** Draw one placeholder row. */ (_, key) => <Pulse key={key} style={styles.skeleton} />)}
        </View>
    );
}

/** Draw the search box. */
function SearchBox() {
    const t = useT();
    const { query } = useStore(searchStore);
    return (
        <View style={[styles.search, query !== '' && styles.searchActive]}>
            <SearchIcon color={colors.text} />
            <TextInput
                accessibilityLabel={t('following.searchPlaceholder')}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={50}
                placeholder={t('following.searchPlaceholder')}
                placeholderTextColor={colors.text}
                style={styles.searchInput}
                value={query}
                onChangeText={setSearchQuery}
            />
            {query !== '' && (
                <Pressable accessibilityLabel={t('following.clearSearch')} accessibilityRole="button" hitSlop={8} onPress={clearSearch}>
                    <CloseIcon color={colors.text} />
                </Pressable>
            )}
        </View>
    );
}

/** Draw what is under the search box: the search results while the user searches, and the people they follow otherwise. */
function ListBody({ secondsSinceAnswer }: { secondsSinceAnswer: number }) {
    const t = useT();
    const { list, surface } = useStore(followingStore);
    const { viewing } = useStore(profileStore);
    const search = useStore(searchStore);
    if (search.status !== 'idle') {
        if (search.status === 'loading') return <ListSkeleton rows={3} />;
        if (search.status === 'error') return <ListMessage title={t('following.loadFailed')} />;
        if (search.results.length === 0) return <ListMessage text={t('following.noResultsText')} title={t('following.noResultsTitle')} />;
        return (
            <View style={styles.rows}>
                <Text style={styles.label}>{t('following.results')}</Text>
                {search.results.map(/** Draw one result. */ (user) => <SearchRow key={user.username} isPending={search.pendingUsername === user.username} user={user} />)}
            </View>
        );
    }
    if (surface === 'loading') return <ListSkeleton rows={5} />;
    if (surface === 'error') {
        return (
            <ListMessage title={t('following.loadFailed')}>
                <Button label={t('common.retry')} tone="quiet" onPress={() => { void loadFollowing(); }} />
            </ListMessage>
        );
    }
    if (list.following.length === 0) return <ListMessage showIcon text={t('following.emptyText')} title={t('following.emptyTitle')} />;
    return (
        <View style={styles.rows}>
            {list.following.map(/** Draw one person. */ (entry) => (
                <FollowingRow key={entry.username} entry={entry} isSelected={entry.username === viewing} secondsSinceAnswer={secondsSinceAnswer} />
            ))}
        </View>
    );
}

/** Draw the card of the people: the requests waiting for the user, the search, and the people they follow. */
export function FollowingList() {
    const t = useT();
    const { list, receivedAt, hasLoaded } = useStore(followingStore);
    const { isBusy } = useStore(profileStore);
    const isCounting = list.following.some(/** Find someone who is working. */ (entry) => entry.live.state === 'working');
    const now = useNow(isCounting);
    const secondsSinceAnswer = Math.max(0, now - receivedAt) / 1000;
    return (
        <View accessibilityLabel={t('following.title')} style={styles.card}>
            {list.requests.length > 0 && (
                <View style={styles.rows}>
                    <Text style={styles.heading}>{`${t('following.requests')} · ${list.requests.length}`}</Text>
                    {list.requests.map(/** Draw one request. */ (request) => <RequestRow key={request.username} isBusy={isBusy} username={request.username} />)}
                </View>
            )}
            <Text style={styles.heading}>{hasLoaded ? `${t('following.title')} · ${list.following.length}` : t('following.title')}</Text>
            <SearchBox />
            <ListBody secondsSinceAnswer={secondsSinceAnswer} />
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 16,
        padding: 20,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    heading: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 20
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 14
    },
    search: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12
    },
    searchActive: {
        borderColor: colors.text
    },
    searchInput: {
        flex: 1,
        paddingVertical: 12,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    rows: {
        gap: 8
    },
    rowGroup: {
        gap: 8
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 8,
        borderRadius: 16
    },
    rowSelected: {
        backgroundColor: colors.surfaceSelected
    },
    result: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    name: {
        flex: 1,
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 18
    },
    streak: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16
    },
    state: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 15
    },
    roundButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 20
    },
    accept: {
        borderColor: colors.reward,
        backgroundColor: colors.reward
    },
    skeleton: {
        height: 56,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    message: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 24
    },
    messageTitle: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 18,
        textAlign: 'center'
    },
    messageText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
        textAlign: 'center'
    }
});
