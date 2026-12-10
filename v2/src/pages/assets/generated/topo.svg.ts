import type { APIRoute } from 'astro';
import { VIEW, contourPaths } from '@/lib/landscape';

/** Static, cacheable contour drawing generated at build time. */
export const GET: APIRoute = () => {
  const paths = contourPaths(11, 8)
    .map((d, i) => `<path d="${d}" stroke-width="${i % 5 === 4 ? 1.3 : 0.7}" opacity="${i % 5 === 4 ? 0.9 : 0.6}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#8a857c" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke">${paths}</g></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
