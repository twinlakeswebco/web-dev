/**
 * Site identity and links for the 2.0 preview.
 *
 * Pages that have not been migrated yet link to production, so nothing in the
 * preview points at a 404 and no preview form ever talks to a live integration.
 * When Phase 5 migrates a page, change its entry here to the local path.
 */
export const SITE = {
  name: 'Twin Lakes Web Co.',
  legalName: 'Twin Lakes Web Co. LLC',
  url: 'https://www.twinlakesweb.com',
  email: 'casey@twinlakesweb.com',
  owner: 'Casey Keown',
  region: 'Grayson County, Kentucky',
  description:
    'Twin Lakes Web Co. designs fast, professional websites for businesses and organizations in Leitchfield, Grayson County, and communities across Central Kentucky.',
} as const;

const PROD = SITE.url;

export const LINKS = {
  home: '/',
  services: `${PROD}/services/`,
  work: `${PROD}/work/`,
  about: `${PROD}/about/`,
  blog: `${PROD}/blog/`,
  contact: `${PROD}/contact/`,
  merch: 'https://merch.twinlakesweb.com/',
  store: 'https://store.twinlakesweb.com/',
  consult: 'https://calendar.app.google/ZXUK3d3zYTUcgLhw5',
  facebook: 'https://www.facebook.com/profile.php?id=61590846744430',
  article: (slug: string) => `${PROD}/blog/articles/${slug}/`,
} as const;

export const NAV = [
  { label: 'Services', href: LINKS.services },
  { label: 'Work', href: LINKS.work },
  { label: 'About', href: LINKS.about },
  { label: 'Blog', href: LINKS.blog },
  { label: 'Merch', href: LINKS.merch },
  { label: 'Contact', href: LINKS.contact },
] as const;

export const SERVICE_AREA =
  'Leitchfield, Clarkson, Caneyville, Rough River Lake, Nolin Lake, and Grayson County, plus businesses across Central Kentucky.';
