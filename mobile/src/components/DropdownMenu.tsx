import { createContext, useContext, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import { AnimatedPanel } from '@/components/AnimatedPanel';
import { BlurBackground } from '@/components/BlurBackground';
import { useLeaving } from '@/hooks/useLeaving';
import { useT, type PlainTranslationKey } from '@/i18n/i18n';
import { colors, fonts } from '@/theme';

/** The space between the button and its menu, and where the menu comes from: toward the top right. */
export const MENU_GAP = 8;
const MENU_FROM = { x: 10, y: -10 };

/** The view that fills the phone from its top, under the status bar. `ScreenFrame` gives it, and a menu measures its button from there. */
export const MenuFrameContext = createContext<RefObject<HostInstance | null>>({ current: null });

/** Where the menu hangs: under the button, and lined up with its right side. */
interface MenuPosition {
    top: number;
    right: number;
}

interface MenuButtonProps {
    /** The name of the menu, for screen readers. */
    label: string;
    icon: ReactNode;
    /** A value to show before the icon. With it, the button is a pill instead of a circle. */
    text?: string | undefined;
    isOpen: boolean;
    onPress: () => void;
    ref?: Ref<HostInstance>;
}

/** Draw the button that opens a menu. */
export function MenuButton({ label, icon, text, isOpen, onPress, ref }: MenuButtonProps) {
    return (
        <Pressable
            ref={ref}
            accessibilityLabel={text === undefined ? label : `${label}: ${text}`}
            accessibilityRole="button"
            accessibilityState={{ expanded: isOpen }}
            style={[styles.button, text !== undefined && styles.pill]}
            onPress={onPress}
        >
            {text !== undefined && <Text style={styles.value}>{text}</Text>}
            {icon}
        </Pressable>
    );
}

interface MenuPanelProps {
    isLeaving: boolean;
    /** Draw a solid color instead of the blur, for a menu inside the content that the blur shows. */
    isSolid?: boolean;
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
}

/** Draw the panel of a menu around its items. */
export function MenuPanel({ isLeaving, isSolid = false, style, children }: MenuPanelProps) {
    return (
        <AnimatedPanel accessibilityRole="menu" from={MENU_FROM} isLeaving={isLeaving} origin="top right" style={[styles.menu, isSolid && styles.menuSolid, style]}>
            {!isSolid && <BlurBackground />}
            {children}
        </AnimatedPanel>
    );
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
    const frameRef = useContext(MenuFrameContext);
    const buttonRef = useRef<HostInstance>(null);
    const [position, setPosition] = useState<MenuPosition | null>(null);
    const { shown: shownPosition, isLeaving } = useLeaving(position);

    /**
     * Open the menu under the button. The window of the menu starts at the top of the phone, but a measure can start there or under the
     * status bar: the installed app and Expo Go differ. The distance from the frame to the button is the same in both.
     */
    function openMenu(): void {
        frameRef.current?.measureInWindow((_frameX, frameY) => {
            buttonRef.current?.measureInWindow((x, y, width, height) => {
                setPosition({ top: y - frameY + height + MENU_GAP, right: windowWidth - (x + width) });
            });
        });
    }

    /** Close the menu. */
    function closeMenu(): void {
        setPosition(null);
    }

    return (
        <>
            <MenuButton ref={buttonRef} icon={icon} isOpen={position !== null} label={t(label)} text={text} onPress={openMenu} />
            <Modal animationType="none" statusBarTranslucent transparent visible={shownPosition !== null} onRequestClose={closeMenu}>
                <Pressable accessibilityLabel={t(label)} style={StyleSheet.absoluteFill} onPress={closeMenu} />
                {shownPosition !== null && (
                    <MenuPanel isLeaving={isLeaving} style={[styles.menuInWindow, shownPosition]}>
                        {children(closeMenu)}
                    </MenuPanel>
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
    menuInWindow: {
        position: 'absolute'
    },
    menuSolid: {
        backgroundColor: colors.surface
    },
    menu: {
        gap: 8,
        padding: 8,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
        overflow: 'hidden'
    },
    item: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 16,
        backgroundColor: 'rgba(11, 11, 11, 0.35)'
    },
    itemSelected: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)'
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
