import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import vue from 'eslint-plugin-vue';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

const code = ['**/*.{js,mjs,cjs,ts,astro,vue}'];

export default defineConfig([
  globalIgnores(['**/dist/**', '**/.astro/**']),

  {
    files: code,
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
  },
  { files: ['**/*.astro'], extends: [astro.configs.recommended] },
  {
    files: ['**/*.vue'],
    extends: [vue.configs['flat/recommended']],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    files: ['**/*.config.{js,mjs,ts}', 'eslint.config.ts'],
    languageOptions: { globals: globals.node },
  },

  prettier,
]);
