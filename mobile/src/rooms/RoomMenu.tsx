import { StyleSheet, Switch, Text, View } from 'react-native';
import { DropdownMenu, MenuItem } from '@/components/DropdownMenu';
import { MoreIcon } from '@/components/icons';
import { useT } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';
import type { RoomMenuAction, RoomMenuHooks, RoomMenuRoom } from '@/types/rooms';
import { runRoomMenuAction } from './menu';

interface RoomMenuProps {
    room: RoomMenuRoom;
    hooks: RoomMenuHooks;
    /** Open the window that renames the room. Only the owner sees the item. */
    onRename: () => void;
}

/** Draw the button of a room and its menu: the switch that shows or hides the user's missions, and the actions their role allows. */
export function RoomMenu({ room, hooks, onRename }: RoomMenuProps) {
    const t = useT();

    /** Run an action of the menu. */
    function run(action: RoomMenuAction): void {
        void runRoomMenuAction(action, room, hooks);
    }

    return (
        <DropdownMenu icon={<MoreIcon color={colors.text} />} label="rooms.openRoomMenu">
            {(close) => (
                <>
                    <View style={styles.switchRow}>
                        <Text style={styles.switchLabel}>{t('rooms.showMissions')}</Text>
                        <Switch
                            accessibilityLabel={t('rooms.showMissions')}
                            thumbColor={colors.white}
                            trackColor={{ false: colors.border, true: colors.reward }}
                            value={room.show_missions}
                            onValueChange={() => { run('toggle-missions'); }}
                        />
                    </View>
                    {room.is_owner && (
                        <>
                            <MenuItem label={t('rooms.rename')} onPress={() => { close(); onRename(); }} />
                            <MenuItem label={t('rooms.copyLink')} onPress={() => { close(); run('copy-link'); }} />
                            <MenuItem label={t('rooms.refreshLink')} onPress={() => { close(); run('refresh-link'); }} />
                            <MenuItem label={t('rooms.deleteRoom')} tone="danger" onPress={() => { close(); run('delete-room'); }} />
                        </>
                    )}
                    <MenuItem label={t('rooms.leaveRoom')} tone="danger" onPress={() => { close(); run('leave-room'); }} />
                </>
            )}
        </DropdownMenu>
    );
}

const styles = StyleSheet.create({
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        paddingVertical: 8,
        paddingLeft: 24,
        paddingRight: 12,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    switchLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    }
});
