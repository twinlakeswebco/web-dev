// Deterministically regenerate local and screenshot-free review posters.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('public/assets/story/local', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 2060, height: 968 }, deviceScaleFactor: 2 });
  for (const [name, t, query] of [['1', 0, ''], ['3', 2.92, ''], ['hannah', 4.7, ''], ['5-review', 4.7, '&screens=withheld']]) {
    await page.goto(`http://127.0.0.1:4321/prototype/monogram/?scene=force&debug&t=${t}${query}`);
    await page.waitForFunction(() => window.__tlDebug?.texturesReady, null, { timeout: 30000 });
    await page.waitForTimeout(500);
    const url = await page.locator('canvas').evaluate(c => c.toDataURL('image/png'));
    for (const width of [720, 1200]) await sharp(Buffer.from(url.split(',')[1], 'base64')).resize({ width }).webp({ quality: 82 }).toFile(`${name === "hannah" ? "public/assets/story/local" : "public/assets/story"}/poster-${name}-${width}.webp`);
  }
} finally { await browser.close(); }
