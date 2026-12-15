/**
 * Content lookups by project, language and locale, with the fallback to English that lets a
 * locale be added before everything is translated.
 */

import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LOCALE } from '../i18n';

export interface Localized<T> {
  entry: T;
  /** True when the locale has no document of its own and the English one stands in. */
  fallback: boolean;
}

function pick<T extends { id: string }>(entries: T[], project: string, name: string, locale: string): Localized<T> | undefined {
  const own = entries.find((e) => e.id === `${project}/${locale}/${name}`);
  if (own) return { entry: own, fallback: false };
  const base = entries.find((e) => e.id === `${project}/${DEFAULT_LOCALE}/${name}`);
  return base ? { entry: base, fallback: locale !== DEFAULT_LOCALE } : undefined;
}

export async function overviewFor(project: string, locale: string): Promise<Localized<CollectionEntry<'overviews'>>> {
  const found = pick(await getCollection('overviews'), project, 'overview', locale);
  if (!found) throw new Error(`src/content/projects/${project}/${DEFAULT_LOCALE}/overview.md is missing`);
  return found;
}

export async function docFor(project: string, language: string, locale: string) {
  return pick(await getCollection('docs'), project, language, locale);
}

/** The locales that have their own text for a document, `name` being `overview` or a language. */
export async function translationsOf(project: string, name: string): Promise<string[]> {
  const entries = name === 'overview' ? await getCollection('overviews') : await getCollection('docs');
  return entries
    .map((e) => e.id.split('/'))
    .filter(([p, , n]) => p === project && n === name)
    .map(([, locale]) => locale);
}

/** `{project}/{language}` of every implementation that has documentation; any other has a placeholder page. */
export async function documented(): Promise<Set<string>> {
  const docs = await getCollection('docs');
  return new Set(
    docs
      .map((e) => e.id.split('/'))
      .filter(([, locale]) => locale === DEFAULT_LOCALE)
      .map(([project, , language]) => `${project}/${language}`),
  );
}

/**
 * Where the raw markdown of a document is served. It mirrors the page's own URL, so the locale
 * leads and the default locale has none: `/raw/iregex/java.md`, `/raw/ja/iregex/java.md`.
 */
export function rawPath(id: string): string {
  const [project, locale, name] = id.split('/');
  return locale === DEFAULT_LOCALE ? `/raw/${project}/${name}.md` : `/raw/${locale}/${project}/${name}.md`;
}
