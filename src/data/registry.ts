/**
 * The registry: every programming language and every project the site knows, and which
 * implementation of which project exists in which language.
 *
 * Facts only: names, identifiers, versions, URLs and code. Nothing here is translated, so no
 * prose belongs here. A project's prose is `src/content/projects/{project}/{locale}/`, and the
 * site's own text is `src/i18n/`.
 *
 * This file imports nothing, so `scripts/sync-readme.mjs` can load it with plain Node.
 */

/**
 * - `released`: a version is on the language's package registry. `version` names the latest.
 * - `prerelease`: only a prerelease is on the registry. `version` names it, as its ecosystem
 *   spells one, and the install lines ask for exactly that version.
 * - `development`: the code exists and nothing is published.
 * - `planned`: named, not started.
 */
export type Status = 'released' | 'prerelease' | 'development' | 'planned';

export interface InstallSnippet {
  /** The tool the snippet is for, as its own name: "Gradle", "npm". */
  tool: string;
  /** Shiki grammar. */
  lang: string;
  code: string;
}

export interface Language {
  /** URL segment, and the suffix of a repository's name: `ltr8-{project}-{slug}`. */
  slug: string;
  name: string;
  /** The package registry its implementations publish to. */
  registry: string;
  /** Shiki grammar for samples in this language. */
  highlight: string;
  /** A package's page on the registry. */
  packageUrl: (pkg: string) => string;
  /** How to depend on a version of a package; `exact` when only that version will do. */
  install: (pkg: string, version: string, exact: boolean) => InstallSnippet[];
}

export interface Standard {
  /** As it is cited: "RFC 9485", "UAX #31". */
  id: string;
  /** The standard's own title. */
  title: string;
  url: string;
}

export interface Implementation {
  /** A `Language` slug. */
  language: string;
  status: Status;
  /** The latest version on the registry: there when `released` or `prerelease`, and only then. */
  version?: string;
  /** The day that version was published, `YYYY-MM-DD`. */
  released?: string;
  /** The name on the registry: Maven `group:artifact`, the npm name, the PyPI name. */
  package: string;
  /** What the code names it by, where that is not the package: a JPMS module, an import. */
  module?: string;
  /** The runtime it needs, in symbols rather than a sentence: "Java 21+". */
  requires?: string;
  /** The public source repository. Absent while it is private or not yet pushed. */
  repository?: string;
  /** A first look, shown on the home page and the language's page. */
  sample?: string;
}

export interface Project {
  /** URL segment: the repository family's name without `ltr8-`. */
  slug: string;
  /** The family's name, which every repository and package carries: `ltr8-iregex`. */
  name: string;
  /** What it is called in a heading. */
  title: string;
  /**
   * - `published`: has pages here.
   * - `upcoming`: listed on the home page, pointing at `home`, with no pages of its own yet.
   */
  stage: 'published' | 'upcoming';
  /** Where an upcoming project lives meanwhile. */
  home?: string;
  /**
   * The project's own repository, which no port owns: its issues, its conformance suite and
   * the account across the ports.
   */
  hub?: string;
  /** SPDX identifier. */
  license?: string;
  standards: Standard[];
  /** In the order their columns and cards are shown. */
  implementations: Implementation[];
}

export const LANGUAGES: Language[] = [
  {
    slug: 'java',
    name: 'Java',
    registry: 'Maven Central',
    highlight: 'java',
    packageUrl: (pkg) => `https://central.sonatype.com/artifact/${pkg.replace(':', '/')}`,
    install: (pkg, version) => {
      const [group, artifact] = pkg.split(':');
      return [
        { tool: 'Gradle', lang: 'kotlin', code: `implementation("${pkg}:${version}")` },
        {
          tool: 'Maven',
          lang: 'xml',
          code: [
            '<dependency>',
            `    <groupId>${group}</groupId>`,
            `    <artifactId>${artifact}</artifactId>`,
            `    <version>${version}</version>`,
            '</dependency>',
          ].join('\n'),
        },
      ];
    },
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    registry: 'npm',
    highlight: 'ts',
    packageUrl: (pkg) => `https://www.npmjs.com/package/${pkg}`,
    install: (pkg, version, exact) => [{ tool: 'npm', lang: 'sh', code: `npm install ${pkg}${exact ? `@${version}` : ''}` }],
  },
  {
    slug: 'python',
    name: 'Python',
    registry: 'PyPI',
    highlight: 'python',
    packageUrl: (pkg) => `https://pypi.org/project/${pkg}/`,
    install: (pkg, version, exact) => [{ tool: 'pip', lang: 'sh', code: `pip install ${pkg}${exact ? `==${version}` : ''}` }],
  },
];

export const PROJECTS: Project[] = [
  {
    slug: 'iregex',
    name: 'ltr8-iregex',
    title: 'I-Regexp',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-iregex',
    license: 'Apache-2.0',
    standards: [
      {
        id: 'RFC 9485',
        title: 'I-Regexp: An Interoperable Regular Expression Format',
        url: 'https://www.rfc-editor.org/rfc/rfc9485',
      },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-07',
        package: 'io.ltr8:ltr8-iregex',
        module: 'io.ltr8.iregex',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-iregex-java',
        sample: `IRegex sku = IRegex.parse("[A-Z]{3}-[0-9]{4}");
sku.matches("ABC-1234");      // true
sku.matches("ABC-1234 ");     // false: the whole string must match
sku.matches("ref ABC-1234");  // false`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-08',
        package: '@ltr8/iregex',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-iregex-typescript',
        sample: `import { parseIRegex } from '@ltr8/iregex';

const sku = parseIRegex('[A-Z]{3}-[0-9]{4}');
sku.matches('ABC-1234'); // true
sku.matches('ABC-1234 '); // false: the whole string must match
sku.matches('ref ABC-1234'); // false`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-09',
        package: 'ltr8-iregex',
        module: 'ltr8.iregex',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-iregex-python',
        sample: `from ltr8.iregex import parse_iregex

sku = parse_iregex("[A-Z]{3}-[0-9]{4}")
sku.matches("ABC-1234")  # True
sku.matches("ABC-1234 ")  # False: the whole string must match
sku.matches("ref ABC-1234")  # False`,
      },
    ],
  },
  {
    slug: 'unicode-identifier',
    name: 'ltr8-unicode-identifier',
    title: 'Unicode Identifiers',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-unicode-identifier',
    license: 'Apache-2.0',
    standards: [
      {
        id: 'UAX #31',
        title: 'Unicode Identifiers and Syntax',
        url: 'https://www.unicode.org/reports/tr31/',
      },
      {
        id: 'UAX #15',
        title: 'Unicode Normalization Forms',
        url: 'https://www.unicode.org/reports/tr15/',
      },
      {
        id: 'UTS #39',
        title: 'Unicode Security Mechanisms',
        url: 'https://www.unicode.org/reports/tr39/',
      },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-08',
        package: 'io.ltr8:ltr8-unicode-identifier',
        module: 'io.ltr8.unicode.identifier',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-java',
        sample: `Unicode unicode = Unicode.runtime();
unicode.confusable("admin", "\\u0430dmin");  // true: Cyrillic a
unicode.firstCollision(List.of("order", "payment", "payrnent"));
// Optional[Collision[first=payment, second=payrnent]]`,
      },
      {
        language: 'typescript',
        status: 'development',
        package: '@ltr8/unicode-identifier',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-typescript',
      },
    ],
  },
  {
    slug: 'tson',
    name: 'tson',
    title: 'TSON',
    stage: 'upcoming',
    home: 'https://tson.io',
    standards: [],
    implementations: [
      { language: 'java', status: 'development', package: 'io.ltr8:tson' },
      { language: 'typescript', status: 'development', package: '@ltr8/tson' },
    ],
  },
];
