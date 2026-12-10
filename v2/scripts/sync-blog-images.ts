/**
 * Copies the social images of the articles shown in the Insights section from the production
 * asset folder (../assets/blog) into public/assets/blog, so the preview is self-contained.
 * Copies only what the homepage uses. The copies are build output and are gitignored.
 */
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { latestPosts } from '../src/lib/blog.ts';

const out = resolve('public/assets/blog');
mkdirSync(out, { recursive: true });
for (const p of latestPosts(3)) {
  if (!p.image) continue;
  const src = resolve('..', p.image.replace(/^\//, ''));
  if (existsSync(src)) copyFileSync(src, resolve(out, basename(src)));
  console.log('insights image', basename(src), existsSync(src) ? 'copied' : 'missing');
}
