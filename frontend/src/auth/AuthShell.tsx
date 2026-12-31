import type { ReactNode } from 'react';
import { LanguageToggle } from '../shared/LanguageToggle';
import { Screen } from '../shared/Screen';

interface AuthShellProps {
    screen: 'login' | 'register';
    /** The card with the form. */
    children: ReactNode;
}

/** Draw what Login and Register share: the wordmark, the language toggle, and the card. */
export function AuthShell({ screen, children }: AuthShellProps) {
    return (
        <Screen name={screen} className={`${screen}-screen`}>
            <div className="auth-header">
                <h1 className="wordmark">ExecutionOS</h1>
                <LanguageToggle />
            </div>
            <div className="auth-body">
                <div className="auth-column">{children}</div>
            </div>
        </Screen>
    );
}
