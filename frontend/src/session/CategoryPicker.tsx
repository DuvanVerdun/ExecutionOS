import { useT } from '../i18n/i18n';
import type { SessionCategory } from '../types/session';

interface CategoryPickerProps {
    category: SessionCategory;
    onChange: (category: SessionCategory) => void;
}

/** Draw the button that changes between deep and shallow work. Deep has three waves, and Shallow one. */
export function CategoryPicker({ category, onChange }: CategoryPickerProps) {
    const t = useT();
    const name = t(`category.${category}`);
    return (
        <button
            type="button"
            className={`plan-category is-${category}`}
            aria-label={`${t('category.label')}: ${name}`}
            onClick={() => { onChange(category === 'deep' ? 'shallow' : 'deep'); }}
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6c3-2.5 6 2.5 9 0s6 2.5 9 0" />
                <path d="M3 12c3-2.5 6 2.5 9 0s6 2.5 9 0" />
                <path d="M3 18c3-2.5 6 2.5 9 0s6 2.5 9 0" />
            </svg>
            <span>{name}</span>
        </button>
    );
}
