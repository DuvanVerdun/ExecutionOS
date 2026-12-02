import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthField } from '@/components/AuthField';
import { Button } from '@/components/Button';
import { FormModal } from '@/components/FormModal';
import { useT } from '@/i18n/i18n';
import { errorStatus } from '@/lib/errors';
import { showMessage } from '@/message';
import { colors, fonts } from '@/theme';
import { patchRoomName, postJoinRoom, postRoom } from './api';
import { buildRoomDisplayLink, buildRoomLink, extractRoomLinkToken } from './links';
import { openRoom } from './navigation';
import { showRoomName } from './rename';
import { loadRooms } from './rooms';

/** The link of a room that was just created, whole to copy and without the protocol to show. */
export interface CreatedRoomLink {
    full: string;
    display: string;
}

interface RoomFormModalProps {
    onClose: () => void;
}

/** Validate the room name, create the room, and show its link. */
export function CreateRoomModal({ onCreated, onClose }: RoomFormModalProps & { onCreated: (link: CreatedRoomLink) => void }) {
    const t = useT();
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    /** Validate the room name and create the room. */
    async function handleSubmit(): Promise<void> {
        if (isSubmitting) return;
        setError('');
        const roomName = name.trim();
        if (!roomName) {
            setError(t('rooms.nameRequired'));
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await postRoom(roomName);
            if (!result.success) {
                setError(t('rooms.createFailed'));
                return;
            }
            onCreated({ full: buildRoomLink(result.room.link_token), display: buildRoomDisplayLink(result.room.link_token) });
            void loadRooms({ silent: true });
        } catch (caught) {
            if (errorStatus(caught) === 401) return;
            console.error('Could not create the room:', caught);
            setError(t('common.serverUnreachable'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <FormModal closeLabel={t('rooms.closeCreate')} isBusy={isSubmitting} title={t('rooms.createTitle')} onClose={onClose}>
            <AuthField
                autoComplete="off" error={error} label={t('rooms.nameLabel')} maxLength={50} value={name}
                onChangeText={(text) => { setName(text); setError(''); }}
            />
            <Button disabled={isSubmitting} label={isSubmitting ? t('rooms.creating') : t('rooms.createTitle')} onPress={() => { void handleSubmit(); }} />
        </FormModal>
    );
}

/** Validate the pasted link and join the room. */
export function JoinRoomModal({ onClose }: RoomFormModalProps) {
    const t = useT();
    const [link, setLink] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    /** Validate the pasted link and join the room. */
    async function handleSubmit(): Promise<void> {
        if (isSubmitting) return;
        setError('');
        const linkToken = extractRoomLinkToken(link);
        if (!linkToken) {
            setError(t('rooms.linkRequired'));
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await postJoinRoom(linkToken);
            if (result.success) {
                onClose();
                openRoom(result.room.id);
                return;
            }
            const invalid = result.status === 400 || result.status === 404;
            setError(invalid ? t('rooms.invalidLink') : t('rooms.joinFailed'));
        } catch (caught) {
            if (errorStatus(caught) === 401) return;
            console.error('Could not join the room:', caught);
            setError(t('common.serverUnreachable'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <FormModal closeLabel={t('rooms.closeJoin')} isBusy={isSubmitting} title={t('rooms.joinTitle')} onClose={onClose}>
            <AuthField autoComplete="off" error={error} label={t('rooms.linkLabel')} value={link} onChangeText={(text) => { setLink(text); setError(''); }} />
            <Button disabled={isSubmitting} label={isSubmitting ? t('rooms.joining') : t('rooms.joinTitle')} onPress={() => { void handleSubmit(); }} />
        </FormModal>
    );
}

/** Ask for a new room name, save it, and show it everywhere the room appears. */
export function RenameRoomModal({ room, onClose }: RoomFormModalProps & { room: { id: number; name: string } }) {
    const t = useT();
    const [name, setName] = useState(room.name);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    /** Check the name, save it, and close the window. */
    async function handleSubmit(): Promise<void> {
        if (isSubmitting) return;
        const newName = name.trim();
        if (!newName) {
            setError(t('rooms.nameRequired'));
            return;
        }
        if (newName === room.name) {
            onClose();
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await patchRoomName(room.id, newName);
            if (!result.success) {
                setError(t('rooms.renameFailed'));
                return;
            }
            showRoomName(room.id, result.name);
            onClose();
        } catch (caught) {
            if (errorStatus(caught) === 401) return;
            console.error('Could not rename the room:', caught);
            setError(t('common.serverUnreachable'));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <FormModal closeLabel={t('rooms.closeRename')} isBusy={isSubmitting} title={t('rooms.renameTitle')} onClose={onClose}>
            <AuthField
                autoComplete="off" error={error} label={t('rooms.nameLabel')} maxLength={50} value={name}
                onChangeText={(text) => { setName(text); setError(''); }}
            />
            <Button disabled={isSubmitting} label={isSubmitting ? t('common.saving') : t('common.save')} onPress={() => { void handleSubmit(); }} />
        </FormModal>
    );
}

/** Show the new room's link, with a button to copy it. */
export function RoomCreatedModal({ link, onClose }: RoomFormModalProps & { link: CreatedRoomLink }) {
    const t = useT();

    /** Copy the new room's link and confirm it. */
    async function handleCopy(): Promise<void> {
        try {
            await Clipboard.setStringAsync(link.full);
            showMessage(t('rooms.linkCopied'), { isSuccess: true });
        } catch (error) {
            console.error('Could not copy the room link:', error);
            showMessage(t('rooms.copyFailed'));
        }
    }

    return (
        <FormModal closeLabel={t('rooms.closeCreated')} title={t('rooms.createdTitle')} onClose={onClose}>
            <View accessibilityLabel={t('rooms.linkLabel')} style={styles.link}>
                <Text numberOfLines={1} selectable style={styles.linkText}>{link.display}</Text>
            </View>
            <Button label={t('rooms.copyLink')} onPress={() => { void handleCopy(); }} />
        </FormModal>
    );
}

const styles = StyleSheet.create({
    link: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12
    },
    linkText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    }
});
