import { ScreenTitle } from '@/components/ScreenTitle';
import { useT } from '@/i18n/i18n';

/** Draw the Plan screen. */
export default function PlanScreen() {
    const t = useT();
    return <ScreenTitle title={t('nav.plan')} />;
}
