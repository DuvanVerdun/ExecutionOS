import { getPasswordRules, isEmail } from '../lib/validation';

/** Return how much of Login is filled in, from 0 to 1. Each field is half. */
export function getLoginProgress(email: string, password: string): number {
    return (Number(isEmail(email)) + Number(password !== '')) / 2;
}

/** Return how much of Register is filled in, from 0 to 1. Each field is half, and each password requirement a part of its half. */
export function getRegisterProgress(email: string, password: string): number {
    const rules = getPasswordRules(password);
    return (Number(isEmail(email)) + rules.filter(/** Keep the ones met. */ ({ isMet }) => isMet).length / rules.length) / 2;
}
