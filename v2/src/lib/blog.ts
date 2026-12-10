import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Reads the production blog Markdown (../blog/*.md) at build time, so the Insights section
 * shows the same articles production publishes. Only published, website-related articles are
 * returned: scheduled posts (date in the future) and local news pieces are left out.
 */
export interface Post { title: string; description: string; slug: string; date: string; image?: string; imageAlt?: string }

const TOPIC = /website|web designer|web design|seo|google|domain|hosting|search/i;

function frontMatter(src: string): Record<string, string> {
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  const out: Record<string, string> = {};
  if (!m) return out;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z_]+):\s*"?(.*?)"?\s*$/i);
    if (kv) out[kv[1]] = kv[2];
  }
  return out;
}

export function latestPosts(n = 3, today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())): Post[] {
  const dir = resolve(process.cwd(), '../blog');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => frontMatter(readFileSync(resolve(dir, f), 'utf8')))
    .filter((fm) => fm.slug && fm.title && fm.date && fm.draft !== 'true')
    .filter((fm) => (fm.publish_on ?? fm.date) <= today)
    .filter((fm) => TOPIC.test(`${fm.target_keyword ?? ''} ${fm.title}`))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, n)
    .map((fm) => ({
      title: fm.title,
      description: fm.meta_description ?? '',
      slug: fm.slug,
      date: fm.date,
      image: fm.social_image,
      imageAlt: fm.social_image_alt,
    }));
}
