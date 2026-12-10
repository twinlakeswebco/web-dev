import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Case studies. Every field that makes a claim about a client is optional, so an entry never
 * has to invent an outcome, metric, or testimonial to satisfy the schema. `status` keeps
 * unfinished work from being presented as a launch.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    client: z.string(),
    industry: z.string(),
    location: z.string().optional(),
    status: z.enum(['launched', 'in-progress', 'concept']),
    launched: z.string().optional(), // ISO month, only when verified
    summary: z.string(),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    liveUrl: z.url().optional(),
    productionCaseStudy: z.url().optional(), // current page on twinlakesweb.com
    screenshots: z
      .object({
        desktop: z.string().optional(),
        mobile: z.string().optional(),
        alt: z.string(),
      })
      .optional(),
    requirements: z.array(z.string()).default([]),
    challenges: z.array(z.string()).default([]),
    approach: z.array(z.string()).default([]),
    architecture: z.array(z.string()).default([]),
    search: z.array(z.string()).default([]),
    outcomes: z.array(z.string()).default([]), // verifiable facts only
    related: z.array(z.string()).default([]),
    permission: z.enum(['confirmed', 'review-only', 'pending']).default('pending'), // screenshot publication scope
  }),
});

export const collections = { projects };
