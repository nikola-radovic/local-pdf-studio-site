import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist/', '.astro/', 'node_modules/', 'public/', '.claude/']),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    rules: {
      // Markup is set from a string in two places only: structured data, which JsonLd
      // escapes, and the install-state script, which is the site's own tested function.
      'astro/no-set-html-directive': ['error'],
    },
  },
  {
    files: ['src/components/JsonLd.astro', 'src/components/InstallStateScript.astro'],
    rules: { 'astro/no-set-html-directive': 'off' },
  },
]);
