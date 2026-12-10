// Usage: node tests/shoot.mjs <path> <outPrefix> <width> <height> <T,T,...> [query]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [path, out, w, h, ts, query = 'scene=force&debug'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => logs.push(m.type() + ': ' + m.text()));
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
for (const t of ts.split(',')) {
  await page.goto(`http://127.0.0.1:4321${path}?${query}&t=${t}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('[data-stage]')?.dataset.mode !== 'loading', null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
  // Scroll so the stage is in view for the given chapter (stage is sticky)
  await page.screenshot({ path: `${out}-t${t}.png` });
}
console.log(logs.join('\n'));
await browser.close();
