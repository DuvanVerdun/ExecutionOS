import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const FEATURES = ['auth', 'session', 'dashboard', 'streak', 'settings', 'header'];

/** Forbid imports from the layers above a folder. The layers are drawn in `docs/architecture.md`. */
function layer(folders, above) {
    return {
        files: folders.map((folder) => `src/${folder}/**/*.{ts,tsx}`),
        ignores: ['**/*.test.{ts,tsx}'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{ group: above.map((folder) => `**/${folder}/*`), message: 'A layer imports only from the layers below it.' }]
            }]
        }
    };
}

export default defineConfig(
    { ignores: ['dist'] },
    {
        files: ['src/**/*.{ts,tsx}'],
        extends: [js.configs.recommended, tseslint.configs.strictTypeChecked, reactHooks.configs.flat.recommended],
        languageOptions: {
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
        },
        rules: {
            /** Numbers and booleans in template strings are safe and read well. */
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true, allowBoolean: true }]
        }
    },
    layer(FEATURES, ['app']),
    layer(['shared'], ['app', ...FEATURES]),
    layer(['lib', 'hooks', 'i18n', 'types'], ['app', 'shared', ...FEATURES])
);
