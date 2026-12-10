// @ts-check
import { defineConfig } from 'astro/config';

// Twin Lakes Web Co. 2.0 development preview.
// This project is NOT production. Production is the static site at the
// repository root, published by GitHub Pages from `main`.
export default defineConfig({
  site: 'https://www.twinlakesweb.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    build: { chunkSizeWarningLimit: 800 },
  },
});
