import { useRef, type ReactNode } from 'react';
import { withCssVariables } from '../lib/css';
import { LanguageToggle } from '../shared/LanguageToggle';
import { Screen } from '../shared/Screen';
import { Flame } from '../streak/Flame';
import { useAuthLayout } from './useAuthLayout';

/** The size of the flame while the form is empty. It is whole when the form is complete. */
const EMPTY_FLAME_SCALE = 0.76;

interface AuthShellProps {
    screen: 'login' | 'register';
    title: string;
    /** How much of the form is filled in, from 0 to 1. The flame grows with it. */
    progress: number;
    /** True while the form is sent. The flame hops. */
    isSubmitting: boolean;
    /** The way to the other screen. On phones it leaves while the keyboard is open. */
    footer: ReactNode;
    /** The form. */
    children: ReactNode;
}

/** Draw what Login and Register share: the wordmark, the language toggle, the flame and the title. On phones it fills the part of the window that the keyboard leaves. */
export function AuthShell({ screen, title, progress, isSubmitting, footer, children }: AuthShellProps) {
    const formRef = useRef<HTMLDivElement>(null);
    const { top, height, isKeyboardOpen, flame, hasHeader, flameRoom } = useAuthLayout(formRef);
    const classes = [
        'auth-page', `has-flame-${flame}`, !hasHeader && 'has-no-header', isKeyboardOpen && 'has-keyboard', isSubmitting && 'is-submitting'
    ].filter(Boolean).join(' ');

    return (
        <Screen name={screen} className="auth-screen">
            <div
                className={classes}
                style={withCssVariables({}, { '--visible-top': `${top}px`, '--visible-height': `${height}px`, '--flame-room': `${flameRoom}px` })}
            >
                <div className="auth-header">
                    <h1 className="wordmark">ExecutionOS</h1>
                    <LanguageToggle />
                </div>
                <div className="auth-body">
                    <Flame scale={EMPTY_FLAME_SCALE + progress * (1 - EMPTY_FLAME_SCALE)} />
                    <h2 className="auth-title">{title}</h2>
                    <div ref={formRef} className="auth-form-column">
                        {children}
                        <div className="auth-footer">{footer}</div>
                    </div>
                </div>
            </div>
        </Screen>
    );
}
