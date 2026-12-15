# ltr8.io

ltr8.io is the home of the **ltr8** libraries and their documentation: small implementations of
published standards, which depend on nothing outside the family except where a language lacks what a
library needs: in Rust, a crate for a value the language has no type for, and for
ltr8-unicode-identifier, a normalization package in Go and in Rust. Each is written in Java,
TypeScript, Python, Go and Rust, or to be.

| Library | Implements | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- | --- |
| [ltr8-unicode-units](https://github.com/ltr8-io/ltr8-unicode-units) | Code points, UTF-8 and UTF-16: [Unicode §3.9](https://www.unicode.org/versions/latest/core-spec/chapter-3/), [RFC 3629](https://www.rfc-editor.org/rfc/rfc3629) | development | development | development | development | development |
| [ltr8-iregex](https://github.com/ltr8-io/ltr8-iregex) | I-Regexp, [RFC 9485](https://www.rfc-editor.org/rfc/rfc9485) | 1.0.0 | 1.0.0 | 1.0.0 | development | development |
| [ltr8-unicode-identifier](https://github.com/ltr8-io/ltr8-unicode-identifier) | [UAX #31](https://www.unicode.org/reports/tr31/), [UAX #15](https://www.unicode.org/reports/tr15/), [UTS #39](https://www.unicode.org/reports/tr39/) | 1.0.1 | 1.0.1 | development | development | development |
| [ltr8-uuid](https://github.com/ltr8-io/ltr8-uuid) | UUIDs, [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562) | development | development | development | development | development |
| [ltr8-bytes](https://github.com/ltr8-io/ltr8-bytes) | Base encodings, [RFC 4648](https://www.rfc-editor.org/rfc/rfc4648) | development | development | development | development | development |
| [ltr8-datetime](https://github.com/ltr8-io/ltr8-datetime) | Dates and times, [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339); durations, [XML Schema 1.1 Part 2](https://www.w3.org/TR/xmlschema11-2/) | development | development | development | development | development |
| [ltr8-http](https://github.com/ltr8-io/ltr8-http) | Media types, [RFC 6838](https://www.rfc-editor.org/rfc/rfc6838), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110), [RFC 6839](https://www.rfc-editor.org/rfc/rfc6839) | development | development | development | development | development |
| [ltr8-internet](https://github.com/ltr8-io/ltr8-internet) | URIs and IRIs, URI Templates, IP addresses, CIDR, EUIs, IDNA2008 host names, mailboxes | development | development | development | development | development |
| [ltr8-number](https://github.com/ltr8-io/ltr8-number) | A number's text, [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) and wider forms | development | development | development | development | development |
| [ltr8-jsonpointer](https://github.com/ltr8-io/ltr8-jsonpointer) | JSON Pointer, [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901) | development | development | development | development | development |

A version is released to its language's package registry; `development` is a port being written,
with nothing published, whose code may still be on a branch; and `planned` a port not yet begun.
`src/data/registry.ts` is the site's record, and each project's hub the authority.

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
