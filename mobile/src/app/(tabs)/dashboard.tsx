import { ScreenTitle } from '@/components/ScreenTitle';
import { useT } from '@/i18n/i18n';

/** Draw the Dashboard screen. */
export default function DashboardScreen() {
    const t = useT();
    return <ScreenTitle title={t('nav.dashboard')} />;
}
