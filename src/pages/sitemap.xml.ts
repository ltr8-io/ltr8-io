/**
 * /sitemap.xml — canonical page index per the sitemaps.org protocol.
 * https://www.sitemaps.org/protocol.html
 *
 * Lists rendered HTML pages only, not the raw-markdown or llms.txt endpoints. Every locale's
 * pages are listed, except a page shown in English for want of a translation: its canonical
 * URL is the English page, which is already here.
 *
 * A page's `lastmod` is the day of the newest release it shows, which is the last change the
 * registry knows of. An overview edited since then is newer than its date says, and a page that
 * shows no release has none.
 */

import type { APIRoute } from 'astro';
import { LANGUAGES } from '../data/registry';
import { LOCALE_CODES, localePath } from '../i18n';
import { docFor, documented, overviewFor } from '../lib/docs';
import {
  implementationOf,
  implementationPath,
  implementationsIn,
  languagePath,
  latestRelease,
  projectBySlug,
  projectPath,
  publishedProjects,
} from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const base = site ? site.toString().replace(/\/$/, '') : 'https://ltr8.io';
  const implementations = [...(await documented())].map((key) => key.split('/'));

  const urls: { loc: string; lastmod?: string }[] = [];
  for (const locale of LOCALE_CODES) {
    // The bare path each page is served at, as its canonical URL has it; the path with a trailing
    // slash redirects to it.
    const add = (path: string, lastmod?: string) =>
      urls.push({ loc: `${base}${localePath(locale, path)}`, lastmod });
    add('/', latestRelease(publishedProjects.flatMap((project) => project.implementations)));
    for (const project of publishedProjects) {
      if (!(await overviewFor(project.slug, locale)).fallback) add(projectPath(project), latestRelease(project.implementations));
    }
    for (const [slug, language] of implementations) {
      const project = projectBySlug(slug);
      if (!(await docFor(slug, language, locale))!.fallback) {
        add(implementationPath(project, language), implementationOf(project, language)?.released);
      }
    }
    LANGUAGES.forEach((language) =>
      add(languagePath(language), latestRelease(implementationsIn(language.slug).map(({ impl }) => impl))),
    );
  }

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(({ loc, lastmod }) => `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`),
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
