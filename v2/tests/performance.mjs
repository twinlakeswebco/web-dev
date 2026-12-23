import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { writeFile, mkdir } from 'node:fs/promises';
await mkdir('test-results', { recursive: true });
const base = process.env.TEST_URL || 'http://127.0.0.1:4322';
const label = process.env.PERF_LABEL || 'current';
for (const mode of ['off','force']) {
 const chrome = await launch({ chromePath:chromium.executablePath(), chromeFlags:['--headless','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-ssl-interstitials','--ignore-certificate-errors'] });
 try {
  const result = await lighthouse(`${base}/?scene=${mode}`, { port:chrome.port, output:'json', logLevel:'error' });
  await writeFile(`test-results/lighthouse-${label}-${mode}.json`, JSON.stringify(result.lhr, null, 2));
  console.log(mode,JSON.stringify({scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,v.score])),metrics:Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time'].map(k=>[k,result.lhr.audits[k].numericValue]))}));
 } finally { await chrome.kill(); }
}
