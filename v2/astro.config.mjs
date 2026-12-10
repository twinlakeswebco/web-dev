// @ts-check
import { defineConfig } from 'astro/config';
import { rm } from 'node:fs/promises';

// Twin Lakes Web Co. 2.0 development preview.
// This project is NOT production. Production is the static site at the
// repository root, published by GitHub Pages from `main`.
export default defineConfig({
  integrations: [{ name: 'local-only-client-screens', hooks: { 'astro:build:done': async ({ dir }) => {
    if (process.env.INCLUDE_CLIENT_SCREENSHOTS === '1') return;
    await rm(new URL('assets/work/', dir), { recursive: true, force: true });
    await rm(new URL('assets/story/local/', dir), { recursive: true, force: true });
    for (const name of ['5', 'hannah']) for (const width of [720, 1200]) await rm(new URL(`assets/story/poster-${name}-${width}.webp`, dir), { force: true });
  } } }],
  site: 'https://www.twinlakesweb.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    build: { chunkSizeWarningLimit: 800 },
  },
});
