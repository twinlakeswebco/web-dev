import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const routes = ['/', '/design/', '/prototype/monogram/', '/work/next-gen-window-cleaning/', '/work/ground-pros/', '/work/hannah-keown-homes/'];
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`routes, layout, semantics at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const route of routes) {
      const response = await page.goto(`${route}?scene=off`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route).toBe(true);
      const broken = await page.locator('img').evaluateAll(images => (images as HTMLImageElement[]).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
      expect(broken, route).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
for (const theme of ['light', 'dark'] as const) {
 test(`axe, menu and focus: ${theme}`, async ({ page, browserName }) => {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of routes) {
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(result.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})), route).toEqual([]);
  }
  await page.goto('/');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name:'Skip to content' })).toBeFocused();
  await page.locator('summary').click();
  await expect(page.locator('.menu a').first()).toBeVisible();
  const menu = await new AxeBuilder({ page }).include('.site-header').analyze();
  expect(menu.violations).toEqual([]);
  await page.getByRole('button', { name:'Dark appearance' }).click();
  await expect(page.getByRole('button', { name:'Dark appearance' })).toHaveAttribute('aria-pressed', String(theme !== 'dark'));
 });
}
test('no JavaScript preserves navigation and proof', async ({ browser }) => {
 const context = await browser.newContext({ javaScriptEnabled:false, viewport:{width:390,height:844} });
 const page = await context.newPage(); await page.goto('/');
 await expect(page.locator('.poster-1')).toBeVisible();
 await page.locator('summary').click(); await expect(page.locator('.menu a').first()).toBeVisible();
 await expect(page.locator('h1')).toContainText('Websites built here.');
 await context.close();
});
test('reduced motion never downloads the scene', async ({ page }) => {
 await page.emulateMedia({ reducedMotion:'reduce' });
 const urls: string[]=[]; page.on('request',r=>urls.push(r.url()));
 await page.goto('/?scene=force');
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','still');
 expect(urls.some(u=>/monogram-scene/.test(u))).toBe(false);
});
test('live textures, runtime reduced motion, context loss', async ({ page, browserName }) => {
 test.skip(browserName !== 'chromium', 'Deterministic software WebGL is verified separately from engine fallback coverage.');
 await page.goto('/prototype/monogram/?scene=force&debug&t=4.7');
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','live', {timeout:30000});
 await page.waitForFunction(()=> (window as any).__tlDebug?.texturesReady);
 await page.emulateMedia({ reducedMotion:'reduce' });
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','still');
 await page.emulateMedia({ reducedMotion:'no-preference' });
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','live', {timeout:30000});
 await page.locator('canvas').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost', {cancelable:true})));
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','static');
});
test('native scrolling reverses the story and keeps geometry bounded', async ({ page, browserName }) => {
 test.skip(browserName !== 'chromium');
 await page.goto('/?scene=force&debug');
 await page.waitForFunction(()=> (window as any).__tlDebug?.texturesReady, null, {timeout:30000});
 for(const chapter of ['5','3','1']) {
   await page.locator(`.chapter[data-chapter="${chapter}"]`).scrollIntoViewIfNeeded();
   await expect.poll(async()=>page.evaluate(()=>(window as any).__tlDebug?.T)).toBeGreaterThanOrEqual(Number(chapter)-1);
 }
 await page.evaluate(()=>scrollTo(0,0));
 await expect.poll(async()=>page.evaluate(()=>(window as any).__tlDebug?.T)).toBeLessThan(0.02);
 expect(await page.evaluate(()=>(window as any).__tlDebug.memory.geometries)).toBeLessThan(120);
});
test('page-cache restoration recreates the scene', async ({ page, browserName }) => {
 test.skip(browserName !== 'chromium');
 await page.goto('/?scene=force&debug&t=2.92');
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','live', {timeout:30000});
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true})));
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','static');
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})));
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','live', {timeout:30000});
});
test('failed textures retain the static fallback', async ({ page, browserName }) => {
 test.skip(browserName !== 'chromium');
 await page.route('**/assets/brand/review-desktop.svg',r=>r.fulfill({status:404,body:'unavailable'}));
 await page.goto('/?scene=force&debug&screens=withheld&t=4.7');
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','static', {timeout:30000});
 await expect(page.locator('.poster-5')).toBeVisible();
});

test('Hannah is the single featured project and screenshots follow publication settings', async ({ page }) => {
 await page.goto('/?scene=off');
 await expect(page.locator('#proof-h')).toHaveText('Hannah Keown Homes');
 await expect(page.locator('.chapter-proof a').first()).toHaveAttribute('href','/work/hannah-keown-homes/');
 const stage=page.locator('[data-stage]');
 if(await stage.getAttribute('data-client-screens')==='true') {
  await expect(stage).toHaveAttribute('data-screen-desktop', /hannah-keown-homes-desktop/);
  await expect(stage).toHaveAttribute('data-screen-mobile', /hannah-keown-homes-mobile/);
 }
 await expect(page.locator('.lake')).toHaveCount(2);
 for(const path of await page.locator('.lake-main').all()) expect((await path.getAttribute('d'))?.endsWith('Z')).toBe(true);
});
test('failed baked lighting preserves the poster and content', async ({ page, browserName }) => {
 test.skip(browserName !== 'chromium');
 await page.route('**/assets/scene/studio-environment.bin',r=>r.fulfill({status:404,body:'unavailable'}));
 await page.goto('/?scene=force');
 await expect(page.locator('[data-stage]')).toHaveAttribute('data-mode','static',{timeout:30000});
 await expect(page.locator('.poster-1')).toBeVisible();
 await expect(page.locator('h1')).toContainText('Websites built here.');
});
