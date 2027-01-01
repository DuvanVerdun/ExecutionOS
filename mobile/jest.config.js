/** Dates in tests are read in one zone, so the results do not depend on the machine. */
process.env.TZ = 'America/Argentina/Buenos_Aires';

module.exports = {
    preset: 'jest-expo',
    setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
    testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}', '<rootDir>/test/**/*.test.{ts,tsx}'],
    moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
    restoreMocks: true,
    testTimeout: 20000
};
