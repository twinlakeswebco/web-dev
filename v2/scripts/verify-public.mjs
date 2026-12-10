import { readdir, readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const allowed = new Set(['hannah-keown-homes-desktop.webp','hannah-keown-homes-desktop-960.webp','hannah-keown-homes-mobile.webp']);
assert.deepEqual(new Set(await readdir('dist/assets/work')), allowed, 'Only approved Hannah assets may be published');
for (const path of ['dist/assets/work/local', 'dist/assets/story/local', 'dist/assets/story/poster-5-720.webp', 'dist/assets/story/poster-5-1200.webp']) {
 let exists = true; try { await access(path); } catch { exists = false; }
 assert.equal(exists, false, `Client-only asset in public output: ${path}`);
}
for(const width of [720,1200]) await access(`dist/assets/story/poster-hannah-${width}.webp`);
async function check(dir) {
 for(const entry of await readdir(dir,{withFileTypes:true})) {
  const path = `${dir}/${entry.name}`;
  if(entry.isDirectory()) await check(path);
  else if(path.endsWith('.html')) {
   const html = await readFile(path,'utf8');
   assert.match(html, /name="robots" content="noindex, nofollow"/, path);
   for(const url of html.match(/\/assets\/work\/[^"'\s,<]+/g) ?? []) assert.ok(allowed.has(url.replace('/assets/work/','')), `Unapproved image: ${url}`);
  }
 }
}
await check('dist');
assert.match(await readFile('dist/_headers','utf8'), /X-Robots-Tag: noindex, nofollow/);
assert.match(await readFile('dist/robots.txt','utf8'), /Disallow: \//);
console.log('Public output: only approved Hannah images/posters; other client assets excluded; indexing restrictions present.');
