import { fireEvent, render, screen } from '@testing-library/react-native';
import LoginScreen from '@/app/(auth)/login';
import { t } from '@/i18n/i18n';
import { fakeFirebase } from '../firebase';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

/** Fill the two fields and press the button. */
async function submit(email: string, password: string): Promise<void> {
    await fireEvent.changeText(screen.getByLabelText(t('auth.register.emailLabel')), email);
    await fireEvent.changeText(screen.getByLabelText(t('auth.passwordLabel')), password);
    await fireEvent.press(screen.getByRole('button', { name: t('auth.login.submit') }));
}

describe('the Login screen', () => {
    beforeEach(async () => {
        fakeFirebase.addAccount('a@example.com', 'Abcdefghij1!', 'u1');
        await render(<LoginScreen />);
    });

    it('asks for both fields', async () => {
        await submit('', '');
        expect(screen.getByText(t('auth.register.emailRequired'))).toBeOnTheScreen();
        expect(screen.getByText(t('auth.login.passwordRequired'))).toBeOnTheScreen();
    });

    it('says that the credentials are wrong without saying which one', async () => {
        await submit('a@example.com', 'wrong');
        expect(await screen.findByText(t('auth.login.wrongCredentials'))).toBeOnTheScreen();
    });
});
