/**
 * Human languages.
 *
 * A locale is the outermost segment of a URL, and the default locale has none: `/iregex/java` is
 * English and `/ja/iregex/java` would be the same page in Japanese. English URLs therefore never
 * move when a translation arrives.
 *
 * Adding a locale is three steps, none of which touches a page:
 *
 *   1. Add it to `LOCALES` below, with a dictionary in `src/i18n/{code}.ts` holding whichever
 *      strings are translated. A missing string falls back to English.
 *   2. Translate content under `src/content/projects/{project}/{code}/`. A missing document falls
 *      back to the English one, shown with a notice.
 *   3. Build. Every page under `src/pages/[...locale]/` is generated once per locale.
 *
 * A locale code must not be a project or language slug; `src/lib/site.ts` checks.
 */

import en, { type Strings } from './en';

export interface LocaleInfo {
  /** The language's own name for itself, for a picker. */
  name: string;
  dir: 'ltr' | 'rtl';
  /** The BCP 47 tag `Intl` formats in: English lists are written as British English writes them. */
  intl: string;
  strings: Partial<Strings>;
}

export const DEFAULT_LOCALE = 'en';

export const LOCALES: Record<string, LocaleInfo> = {
  en: { name: 'English', dir: 'ltr', intl: 'en-GB', strings: en },
};

export const LOCALE_CODES = Object.keys(LOCALES);

/** The dictionary for a locale, with English wherever it has no string of its own. */
export function ui(locale: string): Strings {
  return { ...en, ...(LOCALES[locale]?.strings ?? {}) };
}

/** A site path in a locale: `/iregex/java` is itself in English and `/ja/iregex/java` in `ja`. */
export function localePath(locale: string, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/**
 * `getStaticPaths` entries for a page that exists once per locale. The `[...locale]` rest
 * parameter is undefined for the default locale, which is what leaves its URLs unprefixed.
 */
export function localeStaticPaths() {
  return LOCALE_CODES.map((locale) => ({
    params: { locale: locale === DEFAULT_LOCALE ? undefined : locale },
    props: { locale },
  }));
}
