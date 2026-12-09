// @ts-check
import { defineConfig } from 'astro/config';
import { site } from './src/config/site.ts';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: site.url,
  output: 'static',
  // Every address ends in a slash (`/about/`), and each page builds to `<path>/index.html`.
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The dev server shows the page as it ships: no toolbar injected.
  devToolbar: { enabled: false },
});
