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
 * - `development`: being written, and nothing is published. Its code is on its repository's `main`,
 *   or still on a branch before its first implementation merges; its README is synced once `main`
 *   holds the code.
 * - `planned`: named, and not begun. Its README is not synced.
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
  /** The runtime it needs, in symbols rather than a sentence: "Java 21+". Required unless planned. */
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
  {
    slug: 'go',
    name: 'Go',
    registry: 'pkg.go.dev',
    highlight: 'go',
    packageUrl: (pkg) => `https://pkg.go.dev/${pkg}`,
    install: (pkg, version, exact) => [{ tool: 'go', lang: 'sh', code: `go get ${pkg}${exact ? `@v${version}` : ''}` }],
  },
  {
    slug: 'rust',
    name: 'Rust',
    registry: 'crates.io',
    highlight: 'rust',
    packageUrl: (pkg) => `https://crates.io/crates/${pkg}`,
    install: (pkg, version, exact) => [{ tool: 'Cargo', lang: 'sh', code: `cargo add ${pkg}${exact ? `@=${version}` : ''}` }],
  },
];

/**
 * A port named and not yet written: its repository is public and holds its licence and its rules.
 * `requires` is there where the project's hub has fixed the minimum runtime.
 */
function planned(project: string, language: string, requires?: string): Implementation {
  const pkg: Record<string, string> = {
    java: `io.ltr8:ltr8-${project}`,
    typescript: `@ltr8/${project}`,
    python: `ltr8-${project}`,
    go: `ltr8.io/${project}`,
    rust: `ltr8-${project}`,
  };
  return {
    language,
    status: 'planned',
    package: pkg[language],
    requires,
    repository: `https://github.com/ltr8-io/ltr8-${project}-${language}`,
  };
}

export const PROJECTS: Project[] = [
  {
    slug: 'unicode-units',
    name: 'ltr8-unicode-units',
    title: 'Unicode Units',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-unicode-units',
    license: 'Apache-2.0',
    standards: [
      {
        id: 'Unicode §3.9',
        title: 'The Unicode Standard: Unicode Encoding Forms',
        url: 'https://www.unicode.org/versions/latest/core-spec/chapter-3/',
      },
      {
        id: 'RFC 3629',
        title: 'UTF-8, a transformation format of ISO 10646',
        url: 'https://www.rfc-editor.org/rfc/rfc3629',
      },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-15',
        package: 'io.ltr8:ltr8-unicode-units',
        module: 'io.ltr8.unicode.units',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-units-java',
        sample: `CodePoints.length("café");             // 4
Utf8.length("café");                   // 5
Utf16.loneSurrogateIndex("a\\uD800");   // 1
Quote.of("a\\nb");                      // "a\\u000Ab", quotes included`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-15',
        package: '@ltr8/unicode-units',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-units-typescript',
        sample: `import { codePointLength, isShorterThanUtf8Bytes, utf8Length } from '@ltr8/unicode-units';

const text = 'naïve 😀';
text.length; // 8, UTF-16 units
codePointLength(text); // 7
utf8Length(text); // 11
isShorterThanUtf8Bytes(text, 10); // false`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-15',
        package: 'ltr8-unicode-units',
        module: 'ltr8.unicode_units',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-units-python',
        sample: `from ltr8.unicode_units import code_point_length, is_longer_than_code_points, utf16_length

# Octets that are not UTF-8: each maximal subpart of a sequence is one code point.
code_point_length(b"\\xe2\\x82A")  # 2
utf16_length("\\U0001f600".encode())  # 2
is_longer_than_code_points(b"\\xf0\\x9f\\x98\\x80" * 1000, 999)  # True`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.1',
        released: '2026-12-16',
        package: 'ltr8.io/unicode-units',
        module: 'units',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-units-go',
        sample: `// Octets that end inside a character: h, e acute, and half of a euro sign.
octets := []byte("h\\xc3\\xa9\\xe2\\x82")

units.CodePoints(octets) // 3: one U+FFFD stands for each maximal subpart
units.Check(octets)      // *units.SyntaxError: TRUNCATED at index 3, 2 octets`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.1',
        released: '2026-12-16',
        package: 'ltr8-unicode-units',
        module: 'ltr8_unicode_units',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-units-rust',
        sample: `use ltr8_unicode_units::{code_point_length, decode_utf8, Utf8Reason};

// Octets that end inside a character: "h", "e acute", and half of a euro sign.
let octets = [0x68, 0xC3, 0xA9, 0xE2, 0x82];
assert_eq!(code_point_length(&octets), 3);

let refused = decode_utf8(&octets).unwrap_err();
assert_eq!(refused.reason(), Utf8Reason::Truncated);
assert_eq!((refused.index(), refused.subpart_len()), (3, 2));`,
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
        version: '1.1.0',
        released: '2026-12-17',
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
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: '@ltr8/unicode-identifier',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-typescript',
        sample: `import { unicodeRuntime } from '@ltr8/unicode-identifier';

const unicode = unicodeRuntime();
unicode.confusable('admin', '\\u0430dmin'); // true: Cyrillic a
unicode.firstCollision(['order', 'payment', 'payrnent']);
// { first: 'payment', second: 'payrnent' }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: 'ltr8-unicode-identifier',
        module: 'ltr8.unicode_identifier',
        requires: 'Python 3.12+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-python',
        sample: `from ltr8.unicode_identifier import IdentifierParser, IdentifierProfile, Unicode

parser = IdentifierParser(IdentifierProfile(start_add="_", normalization="NFKC_CASEFOLD"))
parser.parse("Stra\\u00dfe")  # 'strasse'
parser.is_valid("a b")  # False
Unicode.of("17.0").confusable("p\\u0430ypal", "paypal")  # True`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: 'ltr8.io/unicode-identifier',
        module: 'identifier',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-go',
        sample: `import identifier "ltr8.io/unicode-identifier"

parser, err := identifier.NewParser(identifier.Profile{}, identifier.ParserOptions{})
name, err := parser.Parse("cafe\\u0301") // "caf\\u00e9", in NFC
_, err = parser.Parse("user-name")      // *SyntaxError: NOT_IDENTIFIER_CHARACTER at byte 4

u := identifier.Latest()
u.Skeleton("paypal") == u.Skeleton("p\\u0430ypal") // true: a Cyrillic a`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: 'ltr8-unicode-identifier',
        module: 'ltr8_unicode_identifier',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-unicode-identifier-rust',
        sample: `use ltr8_unicode_identifier::{IdentifierParser, IdentifierProfile};

let profile = IdentifierProfile::builder().medial("-").build()?;
let parser = IdentifierParser::builder(profile).max_length(64).build()?;
assert_eq!(parser.parse("user-name")?, "user-name");
assert_eq!(parser.parse("cafe\\u{301}")?, "caf\\u{e9}");
assert_eq!(
    parser.parse("user-").unwrap_err().to_string(),
    "no identifier: a medial character at the end (MEDIAL_AT_END), at byte 4"
);`,
      },
    ],
  },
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
        version: '1.1.0',
        released: '2026-12-17',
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
        version: '1.1.0',
        released: '2026-12-17',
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
        version: '1.1.0',
        released: '2026-12-17',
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
      {
        language: 'go',
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: 'ltr8.io/iregex',
        module: 'iregex',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-iregex-go',
        sample: `import iregex "ltr8.io/iregex"

sku, err := iregex.Parse("[A-Z]{3}-[0-9]{4}") // err is nil
sku.Matches("ABC-1234")                       // true
sku.Matches("ABC-1234 ")                      // false: the whole string must match
sku.Matches("ref ABC-1234")                   // false`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.1.0',
        released: '2026-12-17',
        package: 'ltr8-iregex',
        module: 'ltr8_iregex',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-iregex-rust',
        sample: `use ltr8_iregex::IRegex;

let sku = IRegex::parse("[A-Z]{3}-[0-9]{4}")?;
sku.matches("ABC-1234"); // true
sku.matches("ABC-1234 "); // false: the whole string must match
sku.matches("ref ABC-1234"); // false`,
      },
    ],
  },
  {
    slug: 'number',
    name: 'ltr8-number',
    title: 'Numbers',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-number',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 8259', title: 'The JavaScript Object Notation (JSON) Data Interchange Format', url: 'https://www.rfc-editor.org/rfc/rfc8259' },
      { id: 'ISO/IEC 9899:1999', title: 'Programming languages — C', url: 'https://www.open-std.org/jtc1/sc22/wg14/www/standards' },
      { id: 'IEEE 754-2019', title: 'IEEE Standard for Floating-Point Arithmetic', url: 'https://standards.ieee.org/ieee/754/6210/' },
      { id: 'YAML 1.2.2', title: 'YAML Ain’t Markup Language (YAML™) revision 1.2.2', url: 'https://yaml.org/spec/1.2.2/' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-number',
        module: 'io.ltr8.number',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-number-java',
        sample: `NumberParser json = NumberParser.builder(NumberGrammar.JSON).build();
json.parseDouble("0.1");        // 0.1
json.parseDouble("1e999");      // Infinity: the nearest double
json.parseBigDecimal("1.50");   // 1.50, scale 2
json.parseLong("01");           // NumberSyntaxException: CHARACTER at index 1`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/number',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-number-typescript',
        sample: `import { JSON_NUMBER_GRAMMAR, numberParser } from '@ltr8/number';

const json = numberParser({ grammar: JSON_NUMBER_GRAMMAR });
json.parseNumber('1e999'); // Infinity, the nearest binary64
json.parseDecimal('0.10'); // { unscaled: 10n, exponent: -2 }
json.numberRefusal('01'); // { reason: 'CHARACTER', index: 1 }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-number',
        module: 'ltr8.number',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-number-python',
        sample: `from ltr8.number import NumberGrammar, NumberParser

parser = NumberParser(min=0)
parser.parse_decimal("1.50")  # Decimal('1.50')
parser.try_parse_float("-1")  # None: below the min
NumberParser(NumberGrammar(allow_radix_prefixes=True)).parse_int("0xff")  # 255`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/number',
        module: 'number',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-number-go',
        sample: `import number "ltr8.io/number"

var parser number.Parser            // JSON's number, of at most 128 bytes
parser.ParseFloat64("1e999")        // +Inf <nil>
parser.ParseDecimal("1.50")         // 1.50 <nil>: exact
parser.ParseInt64("01")             // 0 number: unexpected character at index 1`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-number',
        module: 'ltr8_number',
        requires: 'Rust 1.85+',
        repository: 'https://github.com/ltr8-io/ltr8-number-rust',
        sample: `use ltr8_number::{NumberGrammar, NumberParser};

let json = NumberParser::new(NumberGrammar::JSON);
json.parse::<i64>("42")?; // 42
json.parse::<f64>("0.1")?; // 0.1, the nearest binary64
json.parse::<f64>("1e999")?; // f64::INFINITY, the nearest too`,
      },
    ],
  },
  {
    slug: 'bytes',
    name: 'ltr8-bytes',
    title: 'Base Encodings',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-bytes',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 4648', title: 'The Base16, Base32, and Base64 Data Encodings', url: 'https://www.rfc-editor.org/rfc/rfc4648' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-bytes',
        module: 'io.ltr8.bytes',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-bytes-java',
        sample: `byte[] octets = BytesEncoding.BASE64.parse("Zm9vYmFy");  // the octets of "foobar"
BytesEncoding.BASE32.text(octets);                       // "MZXW6YTBOI======"
BytesEncoding.BASE64.isValid("Zm9v YmF");                // false: a space is no base64
BytesParser sha256 = BytesEncoding.BASE64.parser().length(32).build();
sha256.tryParse("TWFu");                                 // Optional.empty: 3 octets`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/bytes',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-bytes-typescript',
        sample: `import { bytesParser, bytesRefusal, bytesText, parseBytes } from '@ltr8/bytes';

parseBytes('TWFu', 'BASE64'); // Uint8Array(3) [77, 97, 110]
bytesText(new Uint8Array([77, 97, 110]), 'BASE32'); // 'JVQW4==='
bytesRefusal('TW-u', 'BASE64'); // { reason: 'CHARACTER', index: 2 }
bytesParser('BASE64', { length: 32 }).refusal('TWFu'); // { constraint: 'LENGTH', count: 3 }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-bytes',
        module: 'ltr8.bytes',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-bytes-python',
        sample: `from ltr8.bytes import bytes_text, is_valid_bytes, parse_bytes

parse_bytes("Zm9vYmFy", "base64")  # b'foobar'
parse_bytes("MZXW6YTBOI======", "base32")  # b'foobar'
bytes_text(b"fooba", "base64url")  # 'Zm9vYmE='
is_valid_bytes("Zm9v YmFy", "base64")  # False`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/bytes',
        module: 'octets',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-bytes-go',
        sample: `import octets "ltr8.io/bytes"

raw, err := octets.Base64.Parse("Zm9vYmFy") // "foobar", nil
octets.Base32.Text(raw)                    // "MZXW6YTBOI======"
octets.Base16.Text(raw)                    // "666f6f626172"
_, err = octets.Base64.Parse("Zm9v\\n\\n\\n\\n") // no character of the alphabet at index 4`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-bytes',
        module: 'ltr8_bytes',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-bytes-rust',
        sample: `use ltr8_bytes::Encoding;

Encoding::Base64.parse("Zm9vYmFy")?;   // b"foobar"
Encoding::Base32.text(b"foob");        // "MZXW6YQ="
Encoding::Base16.parse("666F6f62")?;   // b"foob": either case is read
Encoding::Base64.is_valid("Zm9 YmFy"); // false`,
      },
    ],
  },
  {
    slug: 'uuid',
    name: 'ltr8-uuid',
    title: 'UUIDs',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-uuid',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 9562', title: 'Universally Unique IDentifiers (UUIDs)', url: 'https://www.rfc-editor.org/rfc/rfc9562' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-uuid',
        module: 'io.ltr8.uuid',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-uuid-java',
        sample: `UUID id = Uuids.parse("017F22E2-79B0-7CC3-98C4-DC0C0C07398F");
id.toString();               // "017f22e2-79b0-7cc3-98c4-dc0c0c07398f"
Uuids.variant(id);           // IETF
Uuids.version(id);           // OptionalInt[7]
Uuids.timestampInstant(id);  // Optional[2022-02-22T19:22:22Z]
Uuids.isValid("{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}");  // false`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/uuid',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-uuid-typescript',
        sample: `import { parseUuid, uuidEpochMilliseconds, uuidRefusal, uuidVersion } from '@ltr8/uuid';

const id = parseUuid('019B0E2A-7C00-7000-8000-000000000000'); // '019b0e2a-7c00-7000-8000-000000000000'
uuidVersion(id); // 7
uuidEpochMilliseconds(id); // 1765469223936
uuidRefusal('019b0e2a-7c00-7000-8000-00000000000'); // { reason: 'LENGTH', index: 35 }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-uuid',
        module: 'ltr8.uuid',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-uuid-python',
        sample: `from ltr8.uuid import is_valid_uuid, parse_uuid, uuid_unix_millis

value = parse_uuid("017f22e2-79b0-7cc3-98c4-dc0c0c07398f")
value.version  # 7
uuid_unix_millis(value)  # 1645557742000
is_valid_uuid("urn:uuid:017f22e2-79b0-7cc3-98c4-dc0c0c07398f")  # False`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/uuid',
        module: 'uuids',
        requires: 'Go 1.27+',
        repository: 'https://github.com/ltr8-io/ltr8-uuid-go',
        sample: `import uuids "ltr8.io/uuid"

id, err := uuids.Parse("017F22E2-79B0-7CC3-98C4-DC0C0C07398F") // err is nil
uuids.VersionOf(id)                                   // 7, true
uuids.TimeOf(id)                                      // 2022-02-22 19:22:22 +0000 UTC, true
uuids.Valid("{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}") // false`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-uuid',
        module: 'ltr8_uuid',
        requires: 'Rust 1.85+',
        repository: 'https://github.com/ltr8-io/ltr8-uuid-rust',
        sample: `use ltr8_uuid::{parse, unix_millis, version};

let id = parse("017F22E2-79B0-7CC3-98C4-DC0C0C07398F")?;
version(id);      // Some(7)
unix_millis(id);  // Some(1645557742000)
parse("{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}").is_err();  // true`,
      },
    ],
  },
  {
    slug: 'datetime',
    name: 'ltr8-datetime',
    title: 'Dates and Times',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-datetime',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 3339', title: 'Date and Time on the Internet: Timestamps', url: 'https://www.rfc-editor.org/rfc/rfc3339' },
      { id: 'XML Schema 1.1 Part 2', title: 'W3C XML Schema Definition Language (XSD) 1.1 Part 2: Datatypes', url: 'https://www.w3.org/TR/xmlschema11-2/' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-datetime',
        module: 'io.ltr8.datetime',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-datetime-java',
        sample: `LocalDate day = Dates.parse("2026-01-31");    // 2026-01-31
Dates.parse("2026-02-30");                    // DateTimeSyntaxException: DAY at index 8
Durations.text(Durations.parse("P1DT90M"));   // "PT25H30M": hours carry the days
Periods.text(Period.ofMonths(18));            // "P1Y6M"`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/datetime',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-datetime-typescript',
        sample: `import { dateRefusal, durationText, parseDate, parseDuration, parsePeriod } from '@ltr8/datetime';

parseDate('2026-01-31'); // { year: 2026, month: 1, day: 31 }
dateRefusal('2026-02-30'); // { reason: 'DAY', index: 8, detail: … }
durationText(parseDuration('P1DT90M')); // 'PT25H30M'
parsePeriod('P1Y6M'); // { months: 18 }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-datetime',
        module: 'ltr8.datetime',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-datetime-python',
        sample: `from ltr8.datetime import Date, Duration, OffsetDateTime, Period

str(OffsetDateTime.parse("2026-01-31t23:59:59.500Z"))  # '2026-01-31T23:59:59.5Z'
Date.parse("0000-02-29")  # Date(0, 2, 29)
str(Duration.parse("P1DT2H"))  # 'PT26H'
str(Period.parse("P18M"))  # 'P1Y6M'`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/datetime',
        module: 'datetime',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-datetime-go',
        sample: `import datetime "ltr8.io/datetime"

d, err := datetime.ParseDate("2026-05-17")              // d.Year(), d.Month(), d.Day(): 2026 5 17
_, err = datetime.ParseDate("2026-02-30")               // *datetime.SyntaxError: DAY, at index 8
t, err := datetime.ParseOffsetTime("10:30:15.25+05:30") // t.OffsetMinutes(): 330`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-datetime',
        module: 'ltr8_datetime',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-datetime-rust',
        sample: `use ltr8_datetime::{Date, Duration, OffsetDateTime, Period};

OffsetDateTime::parse("2026-12-15T09:30:00.25+10:00")?.time().offset_minutes(); // 600
Duration::parse("P3W")?.to_string(); // "PT504H"
Period::parse("P18M")?.to_string(); // "P1Y6M"
Date::parse("2026-02-30").unwrap_err().to_string(); // "a day that the month does not have, at byte 8"`,
      },
    ],
  },
  {
    slug: 'internet',
    name: 'ltr8-internet',
    title: 'Network Identifiers',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-internet',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 3986', title: 'Uniform Resource Identifier (URI): Generic Syntax', url: 'https://www.rfc-editor.org/rfc/rfc3986' },
      { id: 'RFC 3987', title: 'Internationalized Resource Identifiers (IRIs)', url: 'https://www.rfc-editor.org/rfc/rfc3987' },
      { id: 'RFC 6570', title: 'URI Template', url: 'https://www.rfc-editor.org/rfc/rfc6570' },
      { id: 'RFC 4291', title: 'IP Version 6 Addressing Architecture', url: 'https://www.rfc-editor.org/rfc/rfc4291' },
      { id: 'RFC 5952', title: 'A Recommendation for IPv6 Address Text Representation', url: 'https://www.rfc-editor.org/rfc/rfc5952' },
      { id: 'RFC 4632', title: 'Classless Inter-domain Routing (CIDR): The Internet Address Assignment and Aggregation Plan', url: 'https://www.rfc-editor.org/rfc/rfc4632' },
      { id: 'RFC 9542', title: 'IANA Considerations and IETF Protocol and Documentation Usage for IEEE 802 Parameters', url: 'https://www.rfc-editor.org/rfc/rfc9542' },
      { id: 'RFC 1123', title: 'Requirements for Internet Hosts -- Application and Support', url: 'https://www.rfc-editor.org/rfc/rfc1123' },
      { id: 'RFC 5890', title: 'Internationalized Domain Names for Applications (IDNA): Definitions and Document Framework', url: 'https://www.rfc-editor.org/rfc/rfc5890' },
      { id: 'RFC 5891', title: 'Internationalized Domain Names in Applications (IDNA): Protocol', url: 'https://www.rfc-editor.org/rfc/rfc5891' },
      { id: 'RFC 5892', title: 'The Unicode Code Points and Internationalized Domain Names for Applications (IDNA)', url: 'https://www.rfc-editor.org/rfc/rfc5892' },
      { id: 'RFC 5893', title: 'Right-to-Left Scripts for Internationalized Domain Names for Applications (IDNA)', url: 'https://www.rfc-editor.org/rfc/rfc5893' },
      { id: 'RFC 3492', title: 'Punycode: A Bootstring encoding of Unicode for Internationalized Domain Names in Applications (IDNA)', url: 'https://www.rfc-editor.org/rfc/rfc3492' },
      { id: 'RFC 5322', title: 'Internet Message Format', url: 'https://www.rfc-editor.org/rfc/rfc5322' },
      { id: 'RFC 5321', title: 'Simple Mail Transfer Protocol', url: 'https://www.rfc-editor.org/rfc/rfc5321' },
      { id: 'RFC 6531', title: 'SMTP Extension for Internationalized Email', url: 'https://www.rfc-editor.org/rfc/rfc6531' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.1',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-internet',
        module: 'io.ltr8.internet',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-internet-java',
        sample: `Inet6Address address = InternetAddress.parseIpv6("2001:DB8:0:0::1");
InternetAddress.text(address);                      // "2001:db8::1"
InternetAddress.tryParseIpv4("0177.0.0.1");         // Optional.empty: no leading zero
HostName.parse("xn--bcher-kva.Example").unicode();  // "bücher.example"
HostName.parse("bücher.example").ascii();           // "xn--bcher-kva.example"`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.1',
        released: '2026-12-17',
        package: '@ltr8/internet',
        requires: 'Node 24+ · Chrome or Edge 143+, Firefox 134+, Safari 18.4+',
        repository: 'https://github.com/ltr8-io/ltr8-internet-typescript',
        sample: `import { hostNameAscii, parseHostName, parseIpv6Address, tryParseIpv4Address } from '@ltr8/internet';

parseIpv6Address('2001:DB8:0:0::1'); // '2001:db8::1'
tryParseIpv4Address('0177.0.0.1'); // undefined: no leading zero
parseHostName('xn--bcher-kva.Example'); // 'bücher.example'
hostNameAscii(parseHostName('bücher.example')); // 'xn--bcher-kva.example'`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-internet',
        module: 'ltr8.internet',
        requires: 'Python 3.12+',
        repository: 'https://github.com/ltr8-io/ltr8-internet-python',
        sample: `from ltr8.internet import HostName, HostPort, parse_ipv6

str(parse_ipv6("2001:DB8::1"))  # '2001:db8::1'
HostName.parse("bücher.example").ascii  # 'xn--bcher-kva.example'
HostPort.parse("[2001:db8::1]:8080").port  # 8080`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/internet',
        module: 'internet',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-internet-go',
        sample: `import internet "ltr8.io/internet"

a, err := internet.ParseIPv6("2001:DB8::1")       // a netip.Addr
n, err := internet.ParseIPv4Network("10.1.2.3/8") // a netip.Prefix; the host bits are kept
name, err := internet.ParseHostName("Bücher.Example")
name.Unicode()                                    // "bücher.example"
name.ASCII()                                      // "xn--bcher-kva.example"`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-internet',
        module: 'ltr8_internet',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-internet-rust',
        sample: `use ltr8_internet::{HostName, parse_ipv6};

assert_eq!(parse_ipv6("2001:DB8:0:0::1")?.to_string(), "2001:db8::1");
let name = HostName::parse("B\\u{fc}cher.example")?;
assert_eq!(name.ascii(), "xn--bcher-kva.example");
assert_eq!(name.unicode(), "b\\u{fc}cher.example");
assert_eq!(parse_ipv6("1::2::3").unwrap_err().to_string(), "a second double colon, at byte 5");`,
      },
    ],
  },
  {
    slug: 'http',
    name: 'ltr8-http',
    title: 'HTTP Field Values',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-http',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 6838', title: 'Media Type Specifications and Registration Procedures', url: 'https://www.rfc-editor.org/rfc/rfc6838' },
      { id: 'RFC 9110', title: 'HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
      { id: 'RFC 6839', title: 'Additional Media Type Structured Syntax Suffixes', url: 'https://www.rfc-editor.org/rfc/rfc6839' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-http',
        module: 'io.ltr8.http',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-http-java',
        sample: `MediaType type = MediaType.parse("Text/HTML; Charset=\\"UTF-8\\"");
type.type();                                      // "text"
type.parameters();                                // {charset=utf-8}
type.toString();                                  // "text/html;charset=utf-8"
MediaType.parse("application/ld+json").suffix();  // Optional[json]
MediaType.isValid("*/*");                         // false: a media range is not a media type`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/http',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-http-typescript',
        sample: `import { isValidMediaType, mediaTypeText, parseMediaType } from '@ltr8/http';

const html = parseMediaType('Text/HTML; Charset="UTF-8"');
mediaTypeText(html); // 'text/html;charset=utf-8'
html.parameters; // [{ name: 'charset', value: 'utf-8' }]
isValidMediaType('*/*'); // false: a media range is not a media type`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-http',
        module: 'ltr8.http',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-http-python',
        sample: `from ltr8.http import MediaType

media_type = MediaType.parse('Text/HTML; Charset="UTF-8"')
str(media_type)  # 'text/html;charset=utf-8'
media_type.parameter("CHARSET")  # 'utf-8'
MediaType.parse("image/svg+xml").suffix  # 'xml'
MediaType.try_parse("text/*")  # None: a media range is not a media type`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/http',
        module: 'httpfield',
        requires: 'Go 1.26+',
        repository: 'https://github.com/ltr8-io/ltr8-http-go',
        sample: `import httpfield "ltr8.io/http"

mediaType, err := httpfield.ParseMediaType("Application/LD+JSON; Charset=UTF-8") // err is nil
mediaType.String()              // "application/ld+json;charset=utf-8"
mediaType.Suffix()              // "json", true
mediaType.Parameter("CHARSET")  // "utf-8", true
httpfield.ValidMediaType("*/*") // false: a media range is not a media type`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-http',
        module: 'ltr8_http',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-http-rust',
        sample: `use ltr8_http::MediaType;

let media_type = MediaType::parse("Application/LD+JSON; charset=UTF-8")?;
media_type.suffix();              // Some("json")
media_type.parameter("CHARSET");  // Some("utf-8")
media_type.to_string();           // "application/ld+json;charset=utf-8"
MediaType::is_valid("*/*");       // false: a media range is not a media type`,
      },
    ],
  },
  {
    slug: 'jsonpointer',
    name: 'ltr8-jsonpointer',
    title: 'JSON Pointer',
    stage: 'published',
    hub: 'https://github.com/ltr8-io/ltr8-jsonpointer',
    license: 'Apache-2.0',
    standards: [
      { id: 'RFC 6901', title: 'JavaScript Object Notation (JSON) Pointer', url: 'https://www.rfc-editor.org/rfc/rfc6901' },
    ],
    implementations: [
      {
        language: 'java',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'io.ltr8:ltr8-jsonpointer',
        module: 'io.ltr8.jsonpointer',
        requires: 'Java 21+',
        repository: 'https://github.com/ltr8-io/ltr8-jsonpointer-java',
        sample: `JsonPointer pointer = JsonPointer.parse("/a~1b/m~0n/0");
pointer.tokens();                          // [a/b, m~n, 0]
pointer.parent().text();                   // "/a~1b/m~0n"
JsonPointer.of("a b", "é").fragment();     // "/a%20b/%C3%A9"
JsonPointer.arrayIndex("01");              // -1: no leading zero`,
      },
      {
        language: 'typescript',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: '@ltr8/jsonpointer',
        requires: 'Node 24+ · browsers',
        repository: 'https://github.com/ltr8-io/ltr8-jsonpointer-typescript',
        sample: `import { jsonPointerRefusal, jsonPointerTokens, parseJsonPointer } from '@ltr8/jsonpointer';

const pointer = parseJsonPointer('/paths/~1users/0');
jsonPointerTokens(pointer); // ['paths', '/users', '0']
jsonPointerRefusal('/a~2'); // { reason: 'ESCAPE', index: 2 }`,
      },
      {
        language: 'python',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-jsonpointer',
        module: 'ltr8.jsonpointer',
        requires: 'Python 3.11+',
        repository: 'https://github.com/ltr8-io/ltr8-jsonpointer-python',
        sample: `from ltr8.jsonpointer import JsonPointer

pointer = JsonPointer.parse("/foo/a~1b/0")
pointer.tokens  # ('foo', 'a/b', '0')
pointer.parent  # JsonPointer(('foo', 'a/b'))
JsonPointer(["m~n", "c%d"]).fragment()  # '/m~0n/c%25d'`,
      },
      {
        language: 'go',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8.io/jsonpointer',
        module: 'jsonpointer',
        requires: 'Go 1.27+',
        repository: 'https://github.com/ltr8-io/ltr8-jsonpointer-go',
        sample: `import jsonpointer "ltr8.io/jsonpointer"

pointer, err := jsonpointer.Parse("/a~1b/0") // err is nil
slices.Collect(pointer.Tokens())          // ["a/b" "0"]
pointer.Parent()                          // "/a~1b"
jsonpointer.ParseFragment("/c%25d/%7E0")  // "/c%d/~0", nil
jsonpointer.ArrayIndex("01")              // 0, false: no leading zero`,
      },
      {
        language: 'rust',
        status: 'released',
        version: '1.0.0',
        released: '2026-12-17',
        package: 'ltr8-jsonpointer',
        module: 'ltr8_jsonpointer',
        requires: 'Rust 1.85+ · no_std, alloc',
        repository: 'https://github.com/ltr8-io/ltr8-jsonpointer-rust',
        sample: `use ltr8_jsonpointer::{array_index, JsonPointer};

let pointer = JsonPointer::parse("/foo/a~1b/0")?;
pointer.tokens().collect::<Vec<_>>();                   // ["foo", "a/b", "0"]
JsonPointer::from_tokens(["c%d", "e^f"]).to_fragment(); // "/c%25d/e%5Ef"
array_index("0");                                       // Some(0)
JsonPointer::parse("/a~2").is_err();                    // true: Reason::Escape, at byte 2`,
      },
    ],
  },
];
