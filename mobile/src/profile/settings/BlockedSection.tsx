import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { LockIcon } from '@/components/icons';
import { Pulse } from '@/components/Pulse';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';
import { SettingsError, SettingsForm, SettingsHeading } from './SettingsParts';
import { loadBlocked, unblockUser } from './settings';
import { settingsStore } from './state';

/** Draw the users that the user blocked, each with the button that unblocks them. */
export function BlockedSection() {
    const t = useT();
    const { blocked, blockedLoad } = useStore(settingsStore);
    return (
        <SettingsForm>
            <SettingsHeading text={t('settings.blockedText')} title={t('settings.blocked')} />
            {blockedLoad === 'loading' && (
                <View accessibilityLabel={t('settings.loading')} accessibilityRole="progressbar" style={styles.list}>
                    {[0, 1, 2].map(/** Draw one placeholder row. */ (key) => <Pulse key={key} style={styles.skeleton} />)}
                </View>
            )}
            {blockedLoad === 'error' && <SettingsError onRetry={() => { void loadBlocked(); }} />}
            {blockedLoad === 'ready' && blocked.length === 0 && (
                <View style={styles.empty}>
                    <LockIcon color={colors.text} />
                    <Text style={styles.emptyTitle}>{t('settings.blockedEmptyTitle')}</Text>
                    <Text style={styles.emptyText}>{t('settings.blockedEmptyText')}</Text>
                </View>
            )}
            {blockedLoad === 'ready' && blocked.length > 0 && (
                <View style={styles.list}>
                    {blocked.map(/** Draw one blocked user. */ (user) => (
                        <View key={user.username} style={styles.row}>
                            <Avatar size="small" username={user.username} />
                            <Text numberOfLines={1} style={styles.name}>{user.username}</Text>
                            <Button label={t('settings.unblock')} tone="quiet" onPress={() => { void unblockUser(user.username); }} />
                        </View>
                    ))}
                </View>
            )}
        </SettingsForm>
    );
}

const styles = StyleSheet.create({
    list: {
        gap: 8
    },
    skeleton: {
        height: 56,
        borderRadius: 16,
        backgroundColor: colors.surfaceSelected
    },
    row: {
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
    empty: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 24
    },
    emptyTitle: {
        color: colors.white,
        fontFamily: fonts.semibold,
        fontSize: 18,
        textAlign: 'center'
    },
    emptyText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
        textAlign: 'center'
    }
});
