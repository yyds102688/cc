import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const site = import.meta.env.SITE ?? 'https://www.lanqi-fluid.example';
  const sitemap = new URL('sitemap-index.xml', site).href;

  const body = [
    '# robots.txt for lanqi-fluid',
    '# Search engines and retrieval-oriented AI crawlers are welcome.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: ' + sitemap,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
