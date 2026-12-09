/**
 * `tsc` reads the tests without Astro's editor plugin, so an `.astro` import in
 * a `.ts` test needs this: an Astro component, as the Container API renders it
 * (tests/home-jobs.test.ts). `astro check` types `.astro` files itself.
 */
declare module '*.astro' {
  type AstroContainer = import('astro/container').experimental_AstroContainer;
  const Component: Parameters<AstroContainer['renderToString']>[0];
  export default Component;
}
