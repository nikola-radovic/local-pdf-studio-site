/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Through Astro's Vite config, so a test can render `.astro` pages with the
// Container API (tests/home-jobs.test.ts); every other test reads the build.
export default getViteConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Builds the site into dist/ before any test file runs.
    globalSetup: ['tests/global-setup.ts'],
    testTimeout: 30_000,
    // tests/lib/html.ts parses every page in one happy-dom window, which keeps
    // each document it parsed (about 5.5 MB a parse of the home page, measured
    // 15 December 2026), so rules-bite's fixtures pass 4 GB; 8 GB holds them.
    execArgv: ['--max-old-space-size=8192'],
  },
});
