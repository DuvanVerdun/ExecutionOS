import { createStore } from '../lib/store';

export const authFormStore = createStore<{
    registerEmail: string;
    registerPassword: string;
    loginEmail: string;
    loginPassword: string;
    /** The general error under the Login button. */
    loginError: string;
}>({
    registerEmail: '',
    registerPassword: '',
    loginEmail: '',
    loginPassword: '',
    loginError: ''
});
