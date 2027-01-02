import { useT } from '../i18n/i18n';
import type { SessionCategory } from '../types/session';

const CATEGORIES: readonly SessionCategory[] = ['shallow', 'deep'];

interface CategoryPickerProps {
    category: SessionCategory;
    onChange: (category: SessionCategory) => void;
}

/** Draw the choice between shallow and deep work. */
export function CategoryPicker({ category, onChange }: CategoryPickerProps) {
    const t = useT();
    return (
        <div className="plan-category" role="group" aria-label={t('category.label')}>
            {CATEGORIES.map(/** Draw the button of one category. */ (option) => (
                <button
                    key={option}
                    type="button"
                    className="plan-category-option"
                    aria-pressed={option === category}
                    onClick={() => { onChange(option); }}
                >
                    {t(`category.${option}`)}
                </button>
            ))}
        </div>
    );
}
