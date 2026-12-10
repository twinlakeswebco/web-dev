// @ts-check
import { defineConfig } from 'astro/config';
import { rm, readdir } from 'node:fs/promises';

// Twin Lakes Web Co. 2.0 development preview.
// This project is NOT production. Production is the static site at the
// repository root, published by GitHub Pages from `main`.
export default defineConfig({
  integrations: [{ name: 'local-only-client-screens', hooks: { 'astro:build:done': async ({ dir }) => {
    await rm(new URL('assets/story/local/', dir), { recursive: true, force: true });
    await rm(new URL('assets/work/local/', dir), { recursive: true, force: true });
    if (process.env.INCLUDE_CLIENT_SCREENSHOTS === '1') return;
    // Owner approved Hannah only for the isolated review URL on 2026-12-10.
    const allowed = new Set(['hannah-keown-homes-desktop.webp', 'hannah-keown-homes-desktop-960.webp', 'hannah-keown-homes-mobile.webp']);
    for (const file of await readdir(new URL('assets/work/', dir))) {
      if (!allowed.has(file)) await rm(new URL(`assets/work/${file}`, dir), { recursive: true, force: true });
    }
    for (const width of [720, 1200]) await rm(new URL(`assets/story/poster-5-${width}.webp`, dir), { force: true });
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
