// Renders the story posters (static fallback images) from the live scene.
// Usage: node tests/posters.mjs   (expects `astro preview` on :4321)
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 2060, height: 968 }, deviceScaleFactor: 2 });
mkdirSync('/tmp/posters', { recursive: true });
for (const [name, t] of [['1', 0], ['3', 2.92], ['5', 4.7]]) {
  await page.goto(`http://127.0.0.1:4321/prototype/monogram/?scene=force&debug&t=${t}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('[data-stage]')?.dataset.mode === 'live', null, { timeout: 30000 });
  await page.waitForTimeout(3500);
  const url = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  writeFileSync(`/tmp/posters/poster-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
