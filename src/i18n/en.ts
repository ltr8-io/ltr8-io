/**
 * English: the site's own text. This is the complete dictionary; every other locale holds a
 * subset of it and falls back here.
 *
 * Names that are the same in every language (a project's, a package's, a standard's, a
 * programming language's) are in `src/data/registry.ts`, not here.
 */

const en = {
  'site.tagline': 'Standards, to the letter',
  'site.description':
    'ltr8.io is the home of the ltr8 libraries: small, dependency-free implementations of published standards, including I-Regexp (RFC 9485) and Unicode identifiers (UAX #31, UAX #15, UTS #39), in Java, TypeScript and more.',
  'site.contentLicense': 'Content licensed under',
  'site.license': 'Libraries licensed under the',

  'nav.projects': 'Libraries',
  'nav.languages': 'Languages',

  'status.released': 'released',
  'status.prerelease': 'prerelease',
  'status.development': 'in development',
  'status.planned': 'planned',
  'status.none': 'not started',

  'home.title': 'ltr8.io: standards, to the letter',
  'home.hero.line1': 'Open standards,',
  'home.hero.line2': 'to the letter.',
  'home.hero.body':
    'ltr8.io is home to the libraries written for <a href="https://tson.io" class="text-teal-700 hover:underline">TSON</a> and published on their own, because each is useful without it. Every library implements a published standard, says precisely what it covers and refuses the rest, and depends on nothing. Each is then ported, language by language, to answer the same way.',
  'home.install.heading': 'Published now',

  'home.matrix.eyebrow': 'Libraries',
  'home.matrix.heading': 'Every library, in every language it speaks',
  'home.matrix.body':
    'A row is a library and a column is a programming language. A version links to that implementation’s documentation.',
  'home.matrix.library': 'Library',
  'home.matrix.upcoming': 'moving here',

  'home.projects.more': 'About the library →',

  'home.principles.eyebrow': 'What each library holds to',
  'home.principles.heading': 'One contract, <span class="text-teal-400">in every port</span>',
  'home.principles': [
    {
      title: 'The standard, and nothing beside it',
      body: 'A library implements a named standard and documents which parts. Input outside it is refused with a reason and a position, never reinterpreted.',
    },
    {
      title: 'No dependencies',
      body: 'Nothing is pulled in at run time, in any language. Adding a library adds that library.',
    },
    {
      title: 'Safe on input you didn’t write',
      body: 'Work is bounded by fixed limits, checked up front. Data gets an answer rather than an exception, and a message can be logged whatever it quotes.',
    },
    {
      title: 'One behaviour across ports',
      body: 'The ports of a library are compared with each other, answer for answer. Where a language forces a difference, the documentation names it.',
    },
  ],

  'home.languages.eyebrow': 'Languages',
  'home.languages.heading': 'Start from your language',
  'home.languages.body': 'Everything published for one ecosystem, with the lines to install it.',

  'home.origin.eyebrow': 'Origin',
  'home.origin.heading': 'Written for <span class="text-teal-400">TSON</span>',
  'home.origin.body':
    '<a href="https://tson.io" class="text-teal-400 underline">TSON</a> (Typed Schema Object Notation) is a schema and data format whose schemas constrain text with I-Regexp patterns and whose names are Unicode identifiers checked for look-alikes. These libraries began as modules of its implementations and moved out with their history, because they know nothing of TSON. TSON’s own implementations will be published here when the specification is ready.',

  'project.implementations': 'Implementations',
  'project.standards': 'Implements',
  'project.docs': 'Documentation →',
  'project.noDocs': 'Documentation follows the first release.',
  'project.package': 'Package',
  'project.requires': 'Requires',
  'project.license': 'Licence',
  'project.hub': 'Project hub',
  'project.hubTitle': 'The project’s own repository: its issues, its conformance suite and the account across the ports',
  'project.repository': 'Source',
  'project.registry': (registry: string) => `On ${registry}`,
  'project.install': 'Install',

  'impl.title': (project: string, language: string) => `${project} for ${language}`,
  'impl.description': (name: string, language: string) => `Documentation for ${name}, the ${language} implementation.`,
  'impl.also': 'Also in',
  'impl.raw': 'view raw ↗',
  'impl.onThisPage': 'On this page',
  'impl.prerelease': 'This version is a prerelease, and may change before its release.',
  'impl.unreleased': 'Not yet released. This documents the library as it stands in development, and may change before its first version.',
  'impl.source': (ref: string) => `From the repository’s README at ${ref}.`,

  'language.title': (language: string) => `ltr8 for ${language}`,
  'language.description': (language: string, registry: string) =>
    `Every ltr8 library with a ${language} implementation, with the lines to install each from ${registry}.`,
  'language.body': (registry: string) => `Released versions are on ${registry}.`,
  'language.none': 'Nothing is published for this language yet.',

  'fallback.notice': (language: string) => `This page is not yet available in ${language}, so it is shown in English.`,
  'locale.label': 'Language',
};

export type Strings = typeof en;
export default en;
