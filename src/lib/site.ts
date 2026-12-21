/**
 * The registry as the pages use it: lookups, paths, and the check that keeps the three
 * namespaces sharing the first URL segment apart.
 *
 *   /{project}               a project                 /iregex
 *   /{project}/{language}    one implementation        /iregex/java
 *   /{language}              everything in a language  /java
 *   /{locale}/…              any of those, translated  /ja/iregex/java
 *
 * The project comes first because it is what has an identity: one standard, one behaviour, one
 * set of tests. An implementation is that project in a language, so it sits beneath it, and a
 * language's own page is an index derived from the registry rather than a place content lives.
 */

import { LANGUAGES, PROJECTS, type Implementation, type Language, type Project } from '../data/registry';
import { LOCALE_CODES } from '../i18n';

/** First segments taken by endpoints and static files. */
const RESERVED = ['raw', 'images', 'llms.txt', 'sitemap.xml', 'robots.txt', 'favicon.svg'];

const SLUG = /^[a-z][a-z0-9-]*$/;

function validate() {
  const owner = new Map<string, string>();
  const claim = (slug: string, what: string) => {
    if (what !== 'locale' && !SLUG.test(slug)) {
      throw new Error(`registry: ${what} slug "${slug}" must be lower-case letters, digits and hyphens`);
    }
    const taken = owner.get(slug);
    if (taken) {
      throw new Error(`registry: "${slug}" is both a ${taken} and a ${what}; they share the first URL segment`);
    }
    owner.set(slug, what);
  };

  RESERVED.forEach((slug) => owner.set(slug, 'reserved path'));
  LOCALE_CODES.forEach((code) => claim(code, 'locale'));
  LANGUAGES.forEach((language) => claim(language.slug, 'language'));
  PROJECTS.forEach((project) => claim(project.slug, 'project'));

  for (const project of PROJECTS) {
    if (project.stage === 'upcoming' && !project.home) {
      throw new Error(`registry: upcoming project "${project.slug}" needs a home to point at`);
    }
    const seen = new Set<string>();
    for (const impl of project.implementations) {
      const at = `${project.slug}/${impl.language}`;
      if (!LANGUAGES.some((l) => l.slug === impl.language)) {
        throw new Error(`registry: ${at} names a language that is not in LANGUAGES`);
      }
      if (seen.has(impl.language)) throw new Error(`registry: ${at} is listed twice`);
      seen.add(impl.language);
      if (isPublished(impl) !== Boolean(impl.version)) {
        throw new Error(`registry: ${at} must have a version exactly when it is released or a prerelease`);
      }
      if (project.stage === 'published' && impl.status !== 'planned' && !impl.requires) {
        throw new Error(`registry: ${at} must say what it requires`);
      }
    }
  }
}

/** Whether a version of it is on its package registry, a prerelease included. */
export function isPublished(impl: Implementation): boolean {
  return impl.status === 'released' || impl.status === 'prerelease';
}

validate();

export const publishedProjects = PROJECTS.filter((p) => p.stage === 'published');
export const upcomingProjects = PROJECTS.filter((p) => p.stage === 'upcoming');

export function projectBySlug(slug: string): Project {
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) throw new Error(`no project "${slug}"`);
  return project;
}

export function languageBySlug(slug: string): Language {
  const language = LANGUAGES.find((l) => l.slug === slug);
  if (!language) throw new Error(`no language "${slug}"`);
  return language;
}

export function implementationOf(project: Project, language: string): Implementation | undefined {
  return project.implementations.find((i) => i.language === language);
}

/** Every published project's implementation in a language, in project order. */
export function implementationsIn(language: string): { project: Project; impl: Implementation }[] {
  return publishedProjects.flatMap((project) => {
    const impl = implementationOf(project, language);
    return impl ? [{ project, impl }] : [];
  });
}

/**
 * The day of the newest release among some implementations: when a page that shows their versions
 * last changed, as far as the registry can say. Nothing, where none of them is released.
 */
export function latestRelease(impls: Implementation[]): string | undefined {
  return impls
    .map((impl) => impl.released)
    .filter((day): day is string => Boolean(day))
    .sort()
    .at(-1);
}

export const projectPath = (project: Project) => `/${project.slug}`;
export const implementationPath = (project: Project, language: string) => `/${project.slug}/${language}`;
export const languagePath = (language: Language) => `/${language.slug}`;

/** The registry page of an implementation that has a version there. */
export function registryUrl(impl: Implementation): string | undefined {
  return isPublished(impl) ? languageBySlug(impl.language).packageUrl(impl.package) : undefined;
}

/**
 * How to depend on an implementation that has a version on its registry; nothing for one that
 * has none. A prerelease is asked for by its exact version, since an installer passes one over.
 */
export function installSnippets(impl: Implementation) {
  return impl.version
    ? languageBySlug(impl.language).install(impl.package, impl.version, impl.status === 'prerelease')
    : [];
}
