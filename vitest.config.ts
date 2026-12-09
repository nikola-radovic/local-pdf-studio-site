import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Builds the site into dist/ before any test file runs.
    globalSetup: ['tests/global-setup.ts'],
    testTimeout: 30_000,
  },
});
