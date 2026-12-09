# ltr8.io

ltr8.io is the home of the **ltr8** libraries and their documentation: small implementations of
published standards, each with no dependencies, each in more than one programming language.

| Library | Implements | Java | TypeScript | Python |
| --- | --- | --- | --- | --- |
| [ltr8-iregex](https://github.com/ltr8-io/ltr8-iregex) | I-Regexp, [RFC 9485](https://www.rfc-editor.org/rfc/rfc9485) | `io.ltr8:ltr8-iregex` | `@ltr8/iregex` | `ltr8-iregex` |
| [ltr8-unicode-identifier](https://github.com/ltr8-io/ltr8-unicode-identifier) | [UAX #31](https://www.unicode.org/reports/tr31/), [UAX #15](https://www.unicode.org/reports/tr15/), [UTS #39](https://www.unicode.org/reports/tr39/) | `io.ltr8:ltr8-unicode-identifier` | in development | |

The libraries were written for [TSON](https://tson.io) (Typed Schema Object Notation) and are
published on their own because they know nothing of TSON and are useful without it. TSON's own
implementations will be published here when its specification is ready.

Built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), to the same
design as [tson.io](https://tson.io).

## How the site is organised

A URL names a project, then a programming language, with the human language in front when it is
not English:

```
/iregex            the project: what it is and what every implementation does
/iregex/java       one implementation's documentation
/java              everything published for one programming language
/ja/iregex/java    the same page in another human language
```

```
src/
  data/registry.ts       # Every project, language and implementation: versions, packages, status
  content/projects/
    {project}/{locale}/
      overview.md        # The project's page
      {language}.md      # An implementation's documentation: its repository's README
  i18n/                  # The site's own text, one dictionary per human language
  pages/[...locale]/     # Every page, generated once per human language
  pages/llms.txt.ts      # Index for LLMs; raw markdown is under /raw/
scripts/sync-readme.mjs  # Copies a library's README in as its documentation
```

`AGENTS.md` has the rules for adding a release, a port, a project or a language.

## Commands

```
npm install
npm run dev                                  # http://localhost:4321
npm run build                                # static site in dist/
node scripts/sync-readme.mjs iregex java     # refresh one implementation's documentation
```

Node 24 is required (`.nvmrc`).

## License

The **source code** in this repository (Astro components, scripts, configuration, and styles) is
licensed under the [MIT License](./LICENSE).

The **written content** under `src/content/` (the project overviews and the libraries'
documentation) is licensed separately under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). An implementation's
documentation is a copy of its repository's README, which that repository also offers under its
own licence.

The **libraries** are licensed under the
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0), each in its own repository.

© 2026 [Litterat Pty Ltd](https://litterat.io)
