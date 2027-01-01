import { useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StatusBar, StyleSheet, Text, useWindowDimensions, type HostInstance } from 'react-native';
import { MenuEntrance } from '@/components/MenuEntrance';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';

/** The space between the button and its menu. */
const MENU_GAP = 8;

/** Where the menu hangs: under the button, and lined up with its right side. */
interface MenuPosition {
    top: number;
    right: number;
}

interface DropdownMenuProps {
    /** The name of the menu, for screen readers. */
    label: PlainTranslationKey;
    /** What the round button shows. */
    icon: ReactNode;
    /** A value to show before the icon. With it, the button is a pill instead of a circle. */
    text?: string;
    /** The items of the menu. It gives the function that closes the menu, for the items to call. */
    children: (close: () => void) => ReactNode;
}

/** Draw a round button, or a pill with a value, that opens a list under it, like the menus of the web. */
export function DropdownMenu({ label, icon, text, children }: DropdownMenuProps) {
    const t = useT();
    const { width: windowWidth } = useWindowDimensions();
    const buttonRef = useRef<HostInstance>(null);
    const [position, setPosition] = useState<MenuPosition | null>(null);

    /** Open the menu under the button. The measure leaves out the status bar, and the window of the menu starts above it, so the bar is added back. */
    function openMenu(): void {
        buttonRef.current?.measureInWindow((x, y, width, height) => {
            setPosition({ top: y + height + MENU_GAP + (StatusBar.currentHeight ?? 0), right: windowWidth - (x + width) });
        });
    }

    /** Close the menu. */
    function closeMenu(): void {
        setPosition(null);
    }

    return (
        <>
            <Pressable
                ref={buttonRef}
                accessibilityLabel={text === undefined ? t(label) : `${t(label)}: ${text}`}
                accessibilityRole="button"
                accessibilityState={{ expanded: position !== null }}
                style={[styles.button, text !== undefined && styles.pill]}
                onPress={openMenu}
            >
                {text !== undefined && <Text style={styles.value}>{text}</Text>}
                {icon}
            </Pressable>
            <Modal animationType="none" statusBarTranslucent transparent visible={position !== null} onRequestClose={closeMenu}>
                <Pressable accessibilityLabel={t(label)} style={StyleSheet.absoluteFill} onPress={closeMenu} />
                {position !== null && (
                    <MenuEntrance accessibilityRole="menu" style={[styles.menu, position]}>
                        {children(closeMenu)}
                    </MenuEntrance>
                )}
            </Modal>
        </>
    );
}

interface MenuItemProps {
    label: string;
    onPress: () => void;
    isSelected?: boolean;
    /** `danger` is for an item that cannot be undone. */
    tone?: 'plain' | 'danger';
}

/** Draw one item of a dropdown menu. */
export function MenuItem({ label, onPress, isSelected = false, tone = 'plain' }: MenuItemProps) {
    return (
        <Pressable
            accessibilityRole="menuitem"
            accessibilityState={{ selected: isSelected }}
            style={[styles.item, isSelected && styles.itemSelected]}
            onPress={onPress}
        >
            <Text style={[styles.itemLabel, isSelected && styles.itemLabelSelected, tone === 'danger' && styles.itemLabelDanger]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 22,
        backgroundColor: colors.surface
    },
    pill: {
        flexDirection: 'row',
        gap: 4,
        width: 'auto',
        height: 40,
        paddingLeft: 14,
        paddingRight: 10,
        borderRadius: 999
    },
    value: {
        color: colors.white,
        fontFamily: fonts.regular,
        fontSize: 14
    },
    menu: {
        position: 'absolute',
        gap: 8,
        padding: 8,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        backgroundColor: colors.surface
    },
    item: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 16,
        backgroundColor: colors.page
    },
    itemSelected: {
        backgroundColor: colors.menuSelected
    },
    itemLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 18
    },
    itemLabelSelected: {
        color: colors.white
    },
    itemLabelDanger: {
        color: colors.cta
    }
});
