import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Pulse } from '@/components/Pulse';
import { useT } from '@/i18n/i18n';
import { useStore } from '@/lib/store';
import { RoomCard } from '@/rooms/RoomCard';
import { CreateRoomModal, JoinRoomModal, RenameRoomModal, RoomCreatedModal, type CreatedRoomLink } from '@/rooms/RoomModals';
import { enterRoomsScreen, leaveRoomsScreen, pollRooms, retryRooms } from '@/rooms/rooms';
import { roomsStore } from '@/rooms/state';
import { colors, fonts } from '@/theme';

/** The window that is open, and what it needs. */
type OpenModal =
    | { kind: 'create' }
    | { kind: 'join' }
    | { kind: 'rename'; room: { id: number; name: string } }
    | { kind: 'created'; link: CreatedRoomLink };

/** Draw the Rooms screen: the rooms of the user, and the buttons that create a room or join one. */
export default function RoomsScreen() {
    const t = useT();
    const { rooms, surface } = useStore(roomsStore);
    const [modal, setModal] = useState<OpenModal | null>(null);
    const [isRetrying, setIsRetrying] = useState(false);

    useFocusEffect(useCallback(() => {
        void enterRoomsScreen();
        return leaveRoomsScreen;
    }, []));

    useEffect(() => {
        const subscription = AppState.addEventListener('change', /** Refresh the rooms as soon as the app comes back. */ (state) => {
            if (state === 'active') void pollRooms();
        });
        return () => { subscription.remove(); };
    }, []);

    /** Reload the rooms after a failed first load. */
    async function handleRetry(): Promise<void> {
        if (isRetrying) return;
        setIsRetrying(true);
        try {
            await retryRooms();
        } finally {
            setIsRetrying(false);
        }
    }

    return (
        <SafeAreaView edges={['top']} style={styles.screen}>
            <AppHeader />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>{t('rooms.title')}</Text>
                <View style={styles.actions}>
                    <View style={styles.action}>
                        <Button label={t('rooms.create')} tone="light" onPress={() => { setModal({ kind: 'create' }); }} />
                    </View>
                    <View style={styles.action}>
                        <Button label={t('rooms.join')} tone="quiet" onPress={() => { setModal({ kind: 'join' }); }} />
                    </View>
                </View>
                {surface === 'loading' && (
                    <View accessibilityLabel={t('rooms.loading')} accessibilityRole="progressbar" style={styles.list}>
                        {[0, 1, 2].map(/** Draw one placeholder card. */ (key) => <Pulse key={key} style={styles.skeleton} />)}
                    </View>
                )}
                {surface === 'rooms' && (
                    <View style={styles.list}>
                        {rooms.map(/** Draw a room card. */ (room) => (
                            <RoomCard key={room.id} room={room} onRename={() => { setModal({ kind: 'rename', room: { id: room.id, name: room.name } }); }} />
                        ))}
                    </View>
                )}
                {surface === 'empty' && (
                    <View style={styles.message}>
                        <Text style={styles.messageTitle}>{t('rooms.emptyTitle')}</Text>
                        <Text style={styles.messageText}>{t('rooms.emptyText')}</Text>
                        <Button label={t('rooms.createTitle')} tone="light" onPress={() => { setModal({ kind: 'create' }); }} />
                    </View>
                )}
                {surface === 'error' && (
                    <View style={styles.message}>
                        <Text style={styles.messageTitle}>{`${t('dashboard.unreachable')} ${t('dashboard.tryAgainSoon')}`}</Text>
                        <Button disabled={isRetrying} label={isRetrying ? t('loading.retrying') : t('common.retry')} tone="quiet" onPress={() => { void handleRetry(); }} />
                    </View>
                )}
            </ScrollView>
            {modal?.kind === 'create' && (
                <CreateRoomModal onClose={() => { setModal(null); }} onCreated={(link) => { setModal({ kind: 'created', link }); }} />
            )}
            {modal?.kind === 'join' && <JoinRoomModal onClose={() => { setModal(null); }} />}
            {modal?.kind === 'rename' && <RenameRoomModal room={modal.room} onClose={() => { setModal(null); }} />}
            {modal?.kind === 'created' && <RoomCreatedModal link={modal.link} onClose={() => { setModal(null); }} />}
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
    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 22
    },
    actions: {
        flexDirection: 'row',
        gap: 12
    },
    action: {
        flex: 1
    },
    list: {
        gap: 16
    },
    skeleton: {
        height: 190,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    message: {
        gap: 16,
        paddingVertical: 32
    },
    messageTitle: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 24,
        lineHeight: 30,
        textAlign: 'center'
    },
    messageText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 24,
        textAlign: 'center'
    }
});
