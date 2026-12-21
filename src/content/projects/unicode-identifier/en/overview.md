---
title: Unicode Identifiers
searchTitle: 'Unicode identifiers and confusables (UTS #39)'
tagline: Valid names, one spelling each, and no look-alikes.
summary: >-
  ltr8-unicode-identifier validates names written in Unicode. It says whether a string is a valid
  identifier, puts text into a form in which two spellings of one name are equal, and finds names
  that look alike.
description: >-
  ltr8-unicode-identifier validates names written in Unicode: identifier syntax (UAX #31),
  normalization (UAX #15), and confusable and mixed-script detection (UTS #39), in Java,
  TypeScript, Python, Go and Rust.
---

## What it implements

ltr8-unicode-identifier brings three Unicode standards together behind one question: can this
string be trusted as a name?

- **Unicode Identifiers and Syntax** ([UAX #31](https://www.unicode.org/reports/tr31/)) says which
  characters may start a name and which may continue one, the rule behind the identifiers of most
  programming languages. A profile is that rule with the characters a format adds or leaves out.
- **Unicode Normalization Forms** ([UAX #15](https://www.unicode.org/reports/tr15/)) defines the
  forms in which equivalent spellings become one string: `é` may be a single character or an `e`
  followed by a combining accent, and the two are equal only once both are in the same form.
- **Unicode Security Mechanisms** ([UTS #39](https://www.unicode.org/reports/tr39/)) defends
  against names that deceive. It gives the characters recommended for identifiers, the skeleton
  that look-alike strings share, as `admin` does with the same word begun by a Cyrillic letter, and
  the restriction levels that limit how scripts mix in one name.

## The questions it answers

- **Is this text an identifier?** An identifier profile judges a string, and a refusal names the
  rule broken, the index and the code point.
- **What name does this text make?** A parser of identifiers reads a text under a profile and the
  lengths it admits, in code points, and answers the name to store, in the profile's form, or why it
  refuses the text: the rule it breaks, a length the parser declines, or one of two limits no
  option moves, a text over 8,192 code points and more than 30 marks in a row.
- **Which form do I compare in?** NFC, NFD, NFKC, NFKD and `NFKC_Casefold`, and a fold of ASCII
  letters alone, each applied to text or asked of it.
- **Does this name read like another?** Two strings are confusable exactly when their skeletons
  are equal, and a set of names can be checked as it grows.
- **Should this character be in a name at all?** The General Security Profile drops obsolete,
  technical and limited-use characters.
- **May a joiner stand here?** U+200C and U+200D are admitted in a name only in the contexts
  UTS #39 permits, as a Persian or a Malayalam name has them.
- **Does this text mix scripts?** A restriction level, from ASCII-only to unrestricted, judges how
  the scripts of one name combine.

## What every implementation holds

The implementations answer the same questions, and are compared to hold them to the same answers.
None of them is the reference: the standards are, and two implementations that disagree are
settled by reading the standard.

- **Every answer is of the host's Unicode version**, unless the caller forces a version the
  implementation carries. The host is whatever carries the character data a program runs on: the
  JDK, the JavaScript engine, the Python interpreter, the Go that builds the program, and in Rust,
  whose standard library has none, the implementation's own tables. Forcing a version changes
  UTS #39's tables and the rules that changed with the version, and nothing else.
- **A property the host answers is asked of the host.** A table is carried only for what the host
  does not answer, or answers for another version. A table of a newer version than the host's
  answers nothing for a character the host does not assign. The Go's script is the one property a
  host answers and is not asked: Go's tables give a character of a later version no script, so the
  Go answers from its own table of 18.0, narrowed by the characters the Go assigns.
- **No policy.** The caller chooses the profile, the level and the form, and the implementation
  answers what that choice admits. The words of a refusal a format shows its users are the
  format's.
- **Input that is data never throws.** Where a rule cannot hold, the answer is the refusing one. A
  parser's `parse` is the one way in that refuses its text with an error: an exception, or an error
  value in Go and Rust. A caller's error, such as an index outside the text, stops at once, with the
  platform's own exception, or in Go and Rust a panic.
- **A name is judged in its profile's form and never normalized for the caller.** Text not in the
  form is refused, so the name stored is the name compared. A parser of identifiers is the one
  exception: a caller makes one to have the text normalized, and is answered the name to store.
- **`NFKC_Casefold` is the Unicode Standard's identifier caseless match** (§3.13, D147): the
  mapping over the text in NFD, then NFC, so that two spellings of one text fold to one string.
- **A skeleton is UTS #39 §4's**: NFD, the default ignorable code points removed from Unicode 15.1,
  the mapping, and NFD again.
- **It depends on the ltr8 family alone.** Every implementation counts a length, and quotes text it
  must show, through [ltr8-unicode-units](/unicode-units/), and depends on nothing else but its
  platform. Where a language's standard library has no normalization, it depends on one package for
  that alone: `golang.org/x/text` in Go and `unicode-normalization` in Rust.

## Unicode versions

Each implementation asks its host what the host answers. The data that changes for characters that
already exist, which is UTS #39's two data files, is carried for a range of Unicode versions, so a
caller can judge by the host's version or force another. Every implementation carries Unicode 15.0,
15.1, 16.0, 17.0 and 18.0.

- **The Java** carries the script extensions for each version too, since the JDK does not answer
  them.
- **The TypeScript** asks the JavaScript engine for the script extensions.
- **The Python** asks `unicodedata` for the identifier properties, the general category, the
  bidirectional class and the forms, of the Python that runs it: Unicode 15.0 on 3.12, 15.1 on
  3.13, 16.0 on 3.14 and 17.0 on 3.15. It carries the script extensions for each version.
- **The Go** asks the `unicode` tables of the Go that builds the program, Unicode 15.0 on 1.26 and
  17.0 on 1.27, and takes the forms from `golang.org/x/text`, whose tables are of that Go's
  version. It carries the script extensions for each version, and answers the script and the
  bidirectional class from tables of 18.0, narrowed by the characters the Go assigns.
- **The Rust** carries every table it reads, of Unicode 18.0, and judges by 18.0 on every compiler.
  Its forms are those of `unicode-normalization`, whose version of Unicode is the crate's own:
  0.1.26 is of 18.0.

Each implementation's documentation says exactly what a forced version changes and what it leaves
to the host.

## Where the implementations differ

The questions are the same; their spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| The host's version | `Unicode.runtime()` | `unicodeRuntime()` | `Unicode.runtime()` | `Runtime()` | `Unicode::latest()`: its tables are its host |
| One version, whatever the host | `Unicode.ofVersion(version)` | `unicodeOf(version)` | `Unicode.of(version)` | `Of(version)` | `Unicode::of(version)` |
| A profile | a builder, from `Unicode.identifierProfile()` | a declaration, a plain record: `identifierProfile({ … })` | `IdentifierProfile(…)`, every part by keyword | `NewProfile(ProfileOptions{…})`; `Profile{}` is the plain one | a builder, from `IdentifierProfile::builder()` |
| What is wrong with a name | `profile.violation(text)`, an `Optional<Violation>` | `identifierViolation(profile, text)`, a `Violation` or `undefined` | `profile.violation(text)`, a `Violation` or `None` | `profile.Violation(text)`, and whether there is one | `profile.violation(text)`, an `Option<Violation>` |
| Text in a form | `form.apply(text)` | `normalize(form, text)` | `normalize(form, text)` | `form.Apply(text)` | `form.apply(text)`, a `Cow<str>` |
| An index counts | UTF-16 code units | UTF-16 code units | code points | bytes of UTF-8 | bytes of UTF-8 |
| A text that is not well formed | holds a lone surrogate | holds a lone surrogate | holds a lone surrogate | holds bytes that are no UTF-8 | only a parser's: bytes that are no UTF-8 |
| A script | `Character.UnicodeScript`, the JDK's | its long name as a string, such as `'Old_Italic'` | its long name as a `str` | `Script`, its long name as a string | `Script`, whose `name()` is its long name |
| A refusal's message | the Java's own words | the TypeScript's own words, naming the runtime's Unicode version where its data decided | the Python's own words, with no character of the text | the Go's own words, with no character of the text | the Rust's own words, with no character of the text |
| The value of a text a parser refuses | given to the caller's `syntax` function, with the index in it; no refusal holds it | none held: the caller applies the profile's form | none held: the caller applies the profile's form | none held: the caller applies the profile's form | none held: the caller applies the profile's form |
| A parser's greatest length of 0 | refused | refused | refused | the default, 256 | refused |
| `Script_Extensions` under a forced version | the forced version's, from a carried table | the runtime's | the forced version's, from a carried table | the forced version's, from a carried table | the forced version's, from a carried table |
| U+200C and U+200D on a host of Unicode 15.0 | `XID_Continue` and `ID_Continue`, as from Unicode 15.1 | neither, as the runtime answers | neither, as Python 3.12 answers | neither, as Go 1.26 answers | no such host: its tables are of 18.0 |
| A dependency | `ltr8-unicode-units` | `@ltr8/unicode-units` | `ltr8-unicode-units` | `ltr8.io/unicode-units`, and `golang.org/x/text` for the forms | `ltr8-unicode-units`, and `unicode-normalization` for the forms |
| A caller's error | `IllegalArgumentException`, `NullPointerException` or `IndexOutOfBoundsException` | `RangeError` | `TypeError` or `ValueError` | a panic | a panic |

The Java and the TypeScript answer alike over every code point and the texts compared, on runtimes
of Unicode 15.0 to 18.0, but for the rows on `Script_Extensions` and on the joiners. The Rust is
compared on runtimes of 18.0 alone, since its tables are of 18.0, and answers as the two do there
but for the texts that hold a lone surrogate, which no Rust `str` holds, and the `Script_Extensions`
the TypeScript answers otherwise. The Go is compared on runtimes of 15.0 and 17.0, and the Python on
runtimes of 15.0, 15.1, 16.0 and 17.0. They answer the joiners as the TypeScript does, and answer as
the Java and the TypeScript do but for three things: they keep apart the two halves of a surrogate
pair that a form or a skeleton brings together, where the Java and the TypeScript join them into one
character; the Go reads a greatest length of 0 as the default; and `Script_Extensions` under a
forced version. The hub lists
[where the implementations differ on purpose](https://github.com/ltr8-io/ltr8-unicode-identifier/blob/main/docs/differences.md),
and why.

Every implementation is released. The implementations agree on a version's major and minor numbers:
a minor or a major release changes what a caller sees, and is made in every implementation together,
once the comparison passes. A patch is one implementation's own fix, and moves no other
implementation's number. A new implementation joins at the project's current version once the
comparison passes.

## Origin

ltr8-unicode-identifier was written for [TSON](https://tson.io) (Typed Schema Object Notation),
whose names are identifiers under a profile and are checked for look-alikes. The Java
implementation was developed inside TSON's own Java implementation and moved out with its history,
because it knows nothing of TSON and is useful without it. The Python, the Go and the Rust were
each written from the hub's documents and its conformance suite.
