/**
 * Website packages. Names, kinds, and starting prices verified on 2026-12-10
 * against production templates/pages/contact.html ("Find Your Starting Point").
 */
export type PackageId = 'dock' | 'boat-ramp' | 'nolin' | 'rough-river' | 'custom';

export interface Package {
  id: PackageId;
  name: string;
  kind: string;
  price: string;
  priceNote: string;
  summary: string;
  anchor: string; // section on the production contact page
}

export const PACKAGES: Package[] = [
  {
    id: 'dock',
    name: 'The Dock',
    kind: 'Custom link page',
    price: '$200',
    priceNote: '',
    summary: 'Your links, all in one place. A branded page under your own web address for social profiles, cards, and QR codes.',
    anchor: 'inquiry',
  },
  {
    id: 'boat-ramp',
    name: 'The Boat Ramp',
    kind: 'One to three-page business website',
    price: '$434',
    priceNote: 'starting at',
    summary: 'A simple place to launch your business online. One to three pages with a contact or lead form.',
    anchor: 'inquiry',
  },
  {
    id: 'nolin',
    name: 'Nolin Lake',
    kind: 'Standard business website',
    price: '$700',
    priceNote: 'starting at',
    summary: 'Your business, professionally presented. Up to five pages, a contact form, and basic search setup.',
    anchor: 'inquiry',
  },
  {
    id: 'rough-river',
    name: 'Rough River',
    kind: 'Business growth website',
    price: '$1,434',
    priceNote: 'starting at',
    summary: 'Built to compete on Google. Up to ten core pages, dedicated service pages, and search research.',
    anchor: 'inquiry',
  },
  {
    id: 'custom',
    name: 'Twin Lakes Custom',
    kind: 'Websites that do more',
    price: 'Custom quote',
    priceNote: 'scoped together',
    summary: 'A website built around how your business works: booking, catalogs, directories, and custom tools.',
    anchor: 'inquiry',
  },
];
