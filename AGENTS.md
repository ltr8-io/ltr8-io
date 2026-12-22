# LTR8.IO — Website

ltr8.io is the home of the ltr8 libraries and their documentation: small implementations of
published standards, which depend on nothing outside the family except where a language lacks what a
library needs: in Rust, a crate for a value the language has no type for, and for
ltr8-unicode-identifier, a normalization package in Go and in Rust. Each is written in Java,
TypeScript, Python, Go and Rust. There are ten, every port of each released:
**ltr8-unicode-units**, the base most of the others count text by, **ltr8-unicode-identifier**,
**ltr8-iregex**, **ltr8-number**, **ltr8-bytes**, **ltr8-uuid**, **ltr8-datetime**,
**ltr8-internet**, **ltr8-http** and **ltr8-jsonpointer**. TSON's own implementations join when they
are published. `README.md` has the table, and `../ltr8-io-standards` manages the family.

The site is built like its sibling, `../../tson-io`: Astro, Tailwind, static output on Cloudflare,
the same layout and type. A pattern that is missing here is usually worth copying from there.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.
`astro dev stop` only tracks the most recent instance, so repeated restarts leave orphans
listening on 4321, 4322, 4323 … — check with `lsof -nP -iTCP:4321-4330 -sTCP:LISTEN` if the site
looks stale or broken locally, since the browser is probably pointed at an older one.

Markdown is rendered through a rehype plugin (`src/lib/rehypeTables.mjs`), and Astro caches the
rendered result in `.astro/`. **Editing that plugin changes nothing until the cache is cleared**:
`rm -rf .astro node_modules/.astro`.

Run `npx astro build` before committing. It is the only check that catches a broken frontmatter
field or a registry entry that breaks one of the rules below.

## Dependencies must be declared

Anything imported by `src/` or named in `astro.config.mjs` belongs in `package.json`
`dependencies`, even when it already resolves locally. A local `node_modules` hoists transitive
packages, so an undeclared import works here and fails on Cloudflare, whose clean install from the
lockfile skips optional peers.

`@astrojs/markdown-remark` is pinned exactly, and moves together with `astro`: astro declares a
peer on it, and a mismatch fails `npm ci` with ERESOLVE. Plugins are passed to
`unified({...})` from that package as `markdown.processor`; `markdown.rehypePlugins` is deprecated.

## Three axes, one URL

The site collects three things that vary independently, and the URL orders them:

```
/{project}                 a project                    /iregex
/{project}/{language}      one implementation           /iregex/java
/{language}                everything in one language   /java
/{locale}/…                any of those, translated     /ja/iregex/java
```

- **Project** comes first because it is what has an identity: a standard, one behaviour, one set
  of tests. Its slug is the repository family's name without `ltr8-`.
- **Programming language** sits beneath the project, since an implementation is that project in a
  language. The slug is the repository's suffix, so `ltr8-{project}-{language}` on GitHub is
  `ltr8.io/{project}/{language}` here. A language's own page, `/java`, holds no content: it is the
  registry read down one column.
- **Human language** is outermost and the default locale, English, has no segment, so an English
  URL never moves when a translation arrives.

Projects, languages and locales share the first segment. `src/lib/site.ts` refuses a build in
which two of them, or a reserved path, have the same slug.

Not built, and reserved: `/{project}/{language}/{version}/` for documentation kept per release,
as tson-io keeps revisions. A version starts with a digit, so it cannot collide with a later
`/{project}/{language}/{page}`.

## Where things live

| What | Where | Translated |
| --- | --- | --- |
| Facts: names, packages, versions, statuses, repositories, samples | `src/data/registry.ts` | never |
| A project's page | `src/content/projects/{project}/{locale}/overview.md` | yes |
| An implementation's documentation | `src/content/projects/{project}/{locale}/{language}.md` | yes |
| The site's own text: navigation, the home page, labels | `src/i18n/{locale}.ts` | yes |

**The registry holds no prose**, because nothing in it is translated. If a sentence is needed,
it belongs in an overview or in the dictionary.

**An implementation's status** is `released` (a version is on the package registry, and `version`
names it), `prerelease` (only a prerelease is there: `version` names it, the chip is amber, and the
install line asks for exactly that version), `development` (being written, nothing published: its
code is on the repository's `main`, or still on a branch before its first implementation merges) or
`planned` (named, and not begun). A planned port needs no `requires`, and is named on its project's
page in one line rather than a card. A port's README is synced only once its `main` holds code:
before that it is the repository's placeholder, and the port's page is one too. The install
lines, the registry links and the home page's matrix all derive from the status. Leave `repository`
out while a repository is private: every link to it is then omitted, here and in the synced README.

**A Go port's module path is `ltr8.io/{project}`**, not its GitHub path. The go command resolves
it by fetching `https://ltr8.io/{project}?go-get=1` and reading the `go-import` tag that the
project's page writes for its Go implementation, so that page must keep serving the tag at that
address once a Go version is tagged. A Go port is tagged only after a deploy that serves its tag.

**A project's `hub`** is its own repository, `ltr8-{project}` with no language suffix, which no
port owns: its issues, its conformance suite and the account across the ports. The project's page
and `/llms.txt` link to it. Its README is the authority on what every port does and where the
ports stand, so an overview here must not contradict it; neither hub names one port as the
reference, and the site says the ports are compared, never that one follows another.

**Every implementation in the registry has a page**, because its README links to
`ltr8.io/{project}/{language}` before the README is synced. Until it has a document the page is a
placeholder that points at the project and its hub: it is not indexed, it is not in the sitemap,
and neither the matrix nor the project's cards link to it.

**A project is `published` or `upcoming`.** An upcoming one is a row on the home page pointing at
its `home`, with no pages here. None is listed now: TSON was one, and was taken out of the
registry until it is nearer; it comes back as an entry with `stage: 'upcoming'`.

## Implementation documentation comes from the README

Each library's README is the account its consumers read, and it is written in that library's
repository. The site does not keep a second copy by hand:

```
node scripts/sync-readme.mjs iregex java            # the README at HEAD of ../java/ltr8-iregex-java
node scripts/sync-readme.mjs iregex java v1.0.1     # at a tag
node scripts/sync-readme.mjs --all
```

The script reads through git, so uncommitted edits in the library are never published, and nor
are commits not yet fetched: a stale clone publishes a stale README. The clones are kept by
language beside this repository, `../{language}/ltr8-{project}-{language}`, and `LTR8_REPOS` points
the script at another directory of them. A ref need not be a tag: `origin/main` is the README as
merged, whatever the clone has checked out. It takes the first heading as the title, turns links to the
repository's files into GitHub links (or plain text, where the registry names no public
repository), and records the commit in `source.ref`.
**Do not edit `{language}.md` under `en/`**: fix the README and sync again.

The overviews are written here, by hand. Each states what every implementation of the project
does, from the text the READMEs share, and where they differ. They go stale when a README
changes a rule or a new port lands, and nothing in the build notices.

## Routine changes

**A release of an existing implementation.** In `src/data/registry.ts` set `version` and
`released` (and `status`, `repository` on a first release); sync its README at the tag; build.
Then read the project's `overview.md` and the first lines of `src/i18n/en.ts` and
`src/lib/llms-about.txt` for anything the release made untrue.

**A new port.** Add the implementation to its project in the registry. If the language is new,
add it to `LANGUAGES` with its package registry, its install lines and its Shiki grammar. Sync
the README once it has one. Add its column to the overview's "where the implementations differ".

**A new project.** Add it to `PROJECTS`, write `src/content/projects/{slug}/en/overview.md`
(`title`, `searchTitle`, `tagline`, `summary`, `description`), sync each README, and add its row to
the share card.

**A new human language.** Add the locale to `LOCALES` in `src/i18n/index.ts` with a dictionary
`src/i18n/{code}.ts` of whichever strings are translated, and translate documents into
`src/content/projects/{project}/{code}/`. Whatever is missing falls back to English: a string
silently, a document with a notice, a canonical URL pointing at the English page, and no entry in
the sitemap. No page file changes: every page is under `src/pages/[...locale]/` and is generated
once per locale. In a page, build every internal link with `localePath(locale, …)` and take every
visible string from `ui(locale)`.

## What a search result shows

A page's heading is in the site's words and its `<title>` in a searcher's. An overview's
`searchTitle` is the phrase someone types, with the standard where one names the library:
"I-Regexp (RFC 9485)", "UUID parsing (RFC 9562)". The project's page is titled
`{searchTitle}: {name}` and an implementation's `{searchTitle} for {language}: {package}`, neither
with " — ltr8.io" after it, since the package's name says ltr8 already. Keep a `searchTitle` under
about forty characters, so that the language still shows where a result is cut short.

`src/components/SEO.astro` writes the rest of the head. An implementation's page states its
library as `SoftwareSourceCode` from the registry, and every page beneath the home page states its
breadcrumbs. No page states the day it last changed, in the sitemap or in its head, as tson.io
states none: nothing here knows that day, and a release's date is not it. The library an
implementation's page describes states the day its version was released.

A page's URL has no trailing slash: `/iregex/java`, never `/iregex/java/`. `html_handling` in
`wrangler.jsonc` serves the bare path and redirects the slash to it, and the canonical URL, the
sitemap and every link on the site use the bare path, so none of them lands on a redirect. Write
a link in an overview the same way. Search Console reported every page as "Page with redirect"
while the links were bare and the pages were served with the slash. A library's README may still
give its page with the slash; that link redirects, and is the README's to change.

Every page shares one card, `public/images/og/home.png`, which lists the libraries and what each
implements. Edit `home.svg` beside it and render it again at 1200×630:

```
node -e "require('sharp')('public/images/og/home.svg').resize(1200, 630).png().toFile('public/images/og/home.png')"
```

## Machine-readable surfaces

`/llms.txt` indexes the raw markdown of every overview and document, with each package and
version. `/raw/{project}/{name}.md` serves that markdown with its frontmatter stripped.
`/sitemap.xml` lists the rendered pages. All three derive from the registry and the content, and
need no edit when either changes. `public/_headers` sets their content types on Cloudflare.

## Documentation

Full documentation: https://docs.astro.build

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
