// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      // Expo Metro resolves these aliases from jsconfig.json; ESLint's default
      // import resolver does not read that file.
      'import/no-unresolved': ['error', { ignore: ['^@/'] }],
    },
  },
]);
