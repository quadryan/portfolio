import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://quadryan.github.io',
  base: '/portfolio',
  // Keep every page styled even if a cached HTML response outlives its CSS asset.
  build: { inlineStylesheets: 'always' },
});
