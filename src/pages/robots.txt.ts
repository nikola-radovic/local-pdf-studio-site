import type { APIRoute } from 'astro';
import { absoluteUrl } from '../lib/registry.ts';

/** Every crawler is allowed, search and AI search crawlers included. */
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
