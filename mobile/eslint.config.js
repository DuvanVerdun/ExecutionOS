const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const FEATURES = ['auth', 'session', 'dashboard', 'streak', 'settings', 'header'];

/** Forbid imports from the layers above a folder. The layers are drawn in `docs/architecture.md`. */
function layer(folders, above) {
    return {
        files: folders.map((folder) => `src/${folder}/**/*.{ts,tsx}`),
        ignores: ['**/*.test.{ts,tsx}'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{ group: above.map((folder) => `@/${folder}/*`), message: 'A layer imports only from the layers below it.' }]
            }]
        }
    };
}

module.exports = defineConfig([
    expoConfig,
    { ignores: ['dist/*'] },
    layer(FEATURES, ['app']),
    layer(['components'], ['app', ...FEATURES]),
    layer(['lib', 'hooks', 'i18n', 'types'], ['app', 'components', ...FEATURES])
]);
