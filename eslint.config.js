// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'dist-ios/*', 'dist-web/*', 'src/data/photos.ts'] },
  // Quotes and apostrophes in screen text are fine in React Native.
  { rules: { 'react/no-unescaped-entities': 'off' } },
  {
    // Recipe rules stay pure TypeScript so they can be tested anywhere.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['react', 'react-*', 'react-native', 'react-native-*', 'expo', 'expo-*', '@expo/*', '@/ui/*', '@/app/*', '@/state/*'] }],
    },
  },
]);
