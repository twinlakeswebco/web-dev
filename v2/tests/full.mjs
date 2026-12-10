// Full-page screenshot. Usage: node tests/full.mjs <path> <out.png> <width> <height> [query] [dark]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [path, out, w, h, query = 'scene=off', dark] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, colorScheme: dark ? 'dark' : 'light' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => errors.push('failed: ' + r.url()));
page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()));
await page.goto(`http://127.0.0.1:4321${path}?${query}`, { waitUntil: 'networkidle' });
// walk the page so lazy images load and the story advances
const H = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < H; y += 500) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
console.log(errors.join('\n') || 'no errors', H);
await browser.close();
