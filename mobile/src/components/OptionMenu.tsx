import type { PlainTranslationKey } from '@/i18n/i18n';
import { useT } from '@/i18n/i18n';
import { colors } from '@/theme';
import { DropdownMenu, MenuItem } from './DropdownMenu';
import { ChevronDownIcon } from './icons';

interface OptionMenuProps<Value extends string> {
    /** The name of the menu, for screen readers. */
    label: PlainTranslationKey;
    options: readonly { value: Value; label: PlainTranslationKey }[];
    selected: Value;
    onSelect: (value: Value) => void;
}

/** Draw a filter button that shows the selected option and opens a list of options under it, with the selected one marked. */
export function OptionMenu<Value extends string>({ label, options, selected, onSelect }: OptionMenuProps<Value>) {
    const t = useT();
    const selectedLabel = t(options.find((option) => option.value === selected)?.label ?? label);

    return (
        <DropdownMenu icon={<ChevronDownIcon color={colors.text} />} label={label} text={selectedLabel}>
            {(close) => options.map(/** Draw the item of one option. The selected one is marked. */ (option) => (
                <MenuItem
                    key={option.value}
                    isSelected={option.value === selected}
                    label={t(option.label)}
                    onPress={() => { close(); onSelect(option.value); }}
                />
            ))}
        </DropdownMenu>
    );
}
