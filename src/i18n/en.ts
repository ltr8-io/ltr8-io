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
    'ltr8.io is the home of the ltr8 libraries: small implementations of published standards, from I-Regexp, UUIDs and RFC 3339 dates to URIs, IDNA host names, media types, JSON Pointer and Unicode identifiers, in Java, TypeScript, Python, Go and Rust.',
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
    'ltr8.io is home to the libraries written for <a href="https://tson.io" class="text-teal-700 hover:underline">TSON</a> and published on their own, because each is useful without it. Every library implements published standards, says precisely what it covers and refuses the rest, and depends on nothing outside the family. Each is written in Java, TypeScript, Python, Go and Rust, and its ports are held to the same tests.',
  'home.glance.heading': 'At a glance',
  'home.glance.libraries': 'libraries',
  'home.glance.languages': 'languages',
  'home.glance.standards': 'standards',
  'home.glance.ports': (ports: number) => `${ports} ports, one for each library in each language`,
  'home.glance.latest': (date: string) => `Released on ${date}`,

  'home.matrix.eyebrow': 'Libraries',
  'home.matrix.heading': 'Every library, in every language it speaks',
  'home.matrix.body':
    'A row is a library and a column is a programming language. A version links to that implementation’s documentation.',
  'home.matrix.library': 'Library',
  'home.matrix.versions':
    'A library’s ports share its major and minor version. Each is released in every port together, and every port passes the hub’s tests at that version. A patch is one port’s own: it fixes that port alone and changes no answer, so the last number can differ from port to port.',
  'home.matrix.upcoming': 'moving here',

  'home.projects.more': 'About the library →',
  'home.samples.label': 'Language',

  'home.standards.eyebrow': 'Standards',
  'home.standards.heading': 'What the libraries implement',
  'home.standards.body': (libraries: number, standards: number) =>
    `${libraries} libraries implement ${standards} published standards: RFCs of the IETF, Unicode’s annexes and technical standards, and the W3C, ISO and IEEE texts that define how a value is written. A library reads and writes the text its standards define, and its page says which parts it covers.`,

  'home.principles.eyebrow': 'What each library holds to',
  'home.principles.heading': 'One contract, <span class="text-teal-400">in every port</span>',
  'home.principles': [
    {
      title: 'The standard, and nothing beside it',
      body: 'A library implements named standards and documents which parts. Input outside them is refused with a reason and a position, never reinterpreted.',
    },
    {
      title: 'No dependencies outside the family',
      body: 'A library needs its platform and, where it builds on one, another ltr8 library. Where a language has no type for a value, or no normalization, its port may take one package for that alone, and its documentation names it.',
    },
    {
      title: 'Safe on input you didn’t write',
      body: 'A text is refused before it is read when it is longer than a default limit, which a caller may raise to a fixed ceiling and no further. Work is bounded up front.',
    },
    {
      title: 'One behaviour across ports',
      body: 'The ports of a library are held to one conformance suite, kept in the project’s hub, which states the answer to every case. Where a language forces a difference, the documentation names it.',
    },
  ],

  'home.languages.eyebrow': 'Languages',
  'home.languages.heading': 'Start from your language',
  'home.languages.body': 'Everything published for one ecosystem, with the lines to install it.',

  'home.origin.eyebrow': 'Origin',
  'home.origin.heading': 'Written for <span class="text-teal-400">TSON</span>',
  'home.origin.body':
    '<a href="https://tson.io" class="text-teal-400 underline">TSON</a> (Typed Schema Object Notation) is a schema and data format. Its schemas constrain text with I-Regexp patterns, its names are Unicode identifiers checked for look-alikes, and its typed values, from UUIDs and dates to media types, URIs and exact numbers, are read by seven more libraries. A tenth, ltr8-unicode-units, counts text in Unicode’s units, and most of the others count text by it. All ten began inside its implementations and moved into repositories of their own, because they know nothing of TSON. TSON’s own implementations will be published here when the specification is ready.',

  'project.implementations': 'Implementations',
  'project.standards': 'Implements',
  'project.docs': 'Documentation →',
  'project.noDocs': 'Documentation follows the first release.',
  'project.planned': 'To be written:',
  'project.plannedTitle': 'Each has its repository, which holds its licence and its rules until the port is written.',
  'project.package': 'Package',
  'project.requires': 'Requires',
  'project.license': 'Licence',
  'project.hub': 'Project hub',
  'project.hubTitle': 'The project’s own repository: its issues, its conformance suite and the account across the ports',
  'project.repository': 'Source',
  'project.registry': (registry: string) => `On ${registry}`,
  'project.install': 'Install',
  // A page's <title>, as a search result shows it: what the library is for, then its name.
  'project.pageTitle': (subject: string, name: string) => `${subject}: ${name}`,

  'impl.title': (project: string, language: string) => `${project} for ${language}`,
  'impl.pageTitle': (subject: string, language: string, pkg: string) => `${subject} for ${language}: ${pkg}`,
  'impl.description': (name: string, language: string) => `Documentation for ${name}, the ${language} implementation.`,
  'impl.also': 'Also in',
  'impl.raw': 'view raw ↗',
  'impl.onThisPage': 'On this page',
  'impl.prerelease': 'This version is a prerelease, and may change before its release.',
  'impl.unreleased': 'Not yet released. This documents the library as it stands in development, and may change before its first version.',
  'impl.source': (ref: string) => `From the repository’s README at ${ref}.`,
  'impl.placeholder':
    'This port is being written. Its documentation is its repository’s README, and appears here once the code is on main.',
  'impl.placeholder.planned': 'This port is not begun. Its documentation will appear here once it is written.',

  'language.title': (language: string) => `ltr8 for ${language}`,
  'language.description': (language: string, registry: string) =>
    `Every ltr8 library with a ${language} implementation, with the lines to install each from ${registry}.`,
  'language.body': (registry: string) => `Released versions are on ${registry}.`,
  'language.none': 'Nothing is published for this language yet.',
  'language.unpublished': (registry: string) => `Nothing is released yet. Released versions will be on ${registry}.`,
  'language.index.library': 'Library',
  'language.index.standards': 'Implements',
  'language.index.package': 'Package',
  'language.index.status': 'Status',
  'language.planned': 'To be written',

  'fallback.notice': (language: string) => `This page is not yet available in ${language}, so it is shown in English.`,
  'locale.label': 'Language',
};

export type Strings = typeof en;
export default en;
