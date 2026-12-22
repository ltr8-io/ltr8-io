/**
 * /sitemap.xml — canonical page index per the sitemaps.org protocol.
 * https://www.sitemaps.org/protocol.html
 *
 * Lists rendered HTML pages only, not the raw-markdown or llms.txt endpoints. Every locale's
 * pages are listed, except a page shown in English for want of a translation: its canonical
 * URL is the English page, which is already here.
 *
 * No page has a `lastmod`: nothing here knows the day a page last changed, and a date that is
 * wrong is worse than none.
 */

import type { APIRoute } from 'astro';
import { LANGUAGES } from '../data/registry';
import { LOCALE_CODES, localePath } from '../i18n';
import { docFor, documented, overviewFor } from '../lib/docs';
import { implementationPath, languagePath, projectBySlug, projectPath, publishedProjects } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const base = site ? site.toString().replace(/\/$/, '') : 'https://ltr8.io';
  const implementations = [...(await documented())].map((key) => key.split('/'));

  const urls: string[] = [];
  for (const locale of LOCALE_CODES) {
    // The bare path each page is served at, as its canonical URL has it; the path with a trailing
    // slash redirects to it.
    const add = (path: string) => urls.push(`${base}${localePath(locale, path)}`);
    add('/');
    for (const project of publishedProjects) {
      if (!(await overviewFor(project.slug, locale)).fallback) add(projectPath(project));
    }
    for (const [project, language] of implementations) {
      if (!(await docFor(project, language, locale))!.fallback) add(implementationPath(projectBySlug(project), language));
    }
    LANGUAGES.forEach((language) => add(languagePath(language)));
  }

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
