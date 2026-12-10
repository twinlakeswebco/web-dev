import { readdir, readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
for (const path of ['dist/assets/work', 'dist/assets/story/local', 'dist/assets/story/poster-5-720.webp', 'dist/assets/story/poster-5-1200.webp']) {
 let exists = true; try { await access(path); } catch { exists = false; }
 assert.equal(exists, false, `Client-only asset in public output: ${path}`);
}
async function check(dir) {
 for(const entry of await readdir(dir,{withFileTypes:true})) {
  const path = `${dir}/${entry.name}`;
  if(entry.isDirectory()) await check(path);
  else if(path.endsWith('.html')) {
   const html = await readFile(path,'utf8');
   assert.match(html, /name="robots" content="noindex, nofollow"/, path);
   assert.doesNotMatch(html, /(?:src|srcset)="\/assets\/work\//, path);
  }
 }
}
await check('dist');
assert.match(await readFile('dist/_headers','utf8'), /X-Robots-Tag: noindex, nofollow/);
assert.match(await readFile('dist/robots.txt','utf8'), /Disallow: \//);
console.log('Public output: no client screenshots or client-bearing posters; indexing restrictions present.');
