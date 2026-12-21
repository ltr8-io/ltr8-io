import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Everything written about a project lives in its own directory, by locale:
//
//   src/content/projects/{project}/{locale}/overview.md     the project's page
//   src/content/projects/{project}/{locale}/{language}.md   one implementation's documentation
//
// so an entry's id is `{project}/{locale}/overview` or `{project}/{locale}/{language}`.
// The facts about a project (versions, packages, repositories) are not here: see
// src/data/registry.ts.

const overviewSchema = z.object({
  /** The project's title, in this locale. */
  title: z.string(),
  /**
   * What a search result calls it: the words and the standard a searcher types, as a phrase that
   * "for Java" can follow. It is the page's `<title>`, with the package's name; the heading on the
   * page stays `title`.
   */
  searchTitle: z.string(),
  /** One line under the title. */
  tagline: z.string(),
  /** A paragraph for the home page and for listings. */
  summary: z.string(),
  /** Meta description. */
  description: z.string(),
});

// An implementation's documentation is its repository's README, copied in by
// scripts/sync-readme.mjs, which writes this frontmatter. A translation keeps `source` as it
// found it, to say which text it is a translation of.
const docSchema = z.object({
  /** The README's own heading: the name the package goes by. */
  title: z.string(),
  description: z.string().optional(),
  source: z
    .object({
      /** The repository's directory name: `ltr8-{project}-{language}`. */
      repository: z.string(),
      /** `git describe` of the commit the text was taken from. */
      ref: z.string(),
      path: z.string(),
    })
    .optional(),
});

export const collections = {
  overviews: defineCollection({
    loader: glob({ pattern: '*/*/overview.md', base: './src/content/projects' }),
    schema: overviewSchema,
  }),

  docs: defineCollection({
    loader: glob({ pattern: ['*/*/*.md', '!*/*/overview.md'], base: './src/content/projects' }),
    schema: docSchema,
  }),
};
