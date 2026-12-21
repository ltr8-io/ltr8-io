---
title: HTTP Field Values
searchTitle: Content-Type media type parsing (RFC 6838)
tagline: The values an HTTP field carries, each read to the RFC that defines it.
summary: >-
  ltr8-http reads the values an HTTP field carries, each to the RFC that defines it. The first,
  and so far the only one, is the media type of a Content-Type field: it is read strictly, refused
  with a reason and a place, and written back in one canonical text.
description: >-
  ltr8-http reads HTTP field values in Java, TypeScript, Python, Go and Rust. The first is the
  media type (RFC 6838, RFC 9110, RFC 6839): read strictly, refused with a reason and an index, and
  written in one spelling.
---

## What an HTTP field value is

An HTTP field carries a value, and the RFC that defines the field gives the value its form.
ltr8-http reads those values, each to its RFC. The media type is the first it reads, and so far
the only one; other fields are to join it.

A media type names the format of a message's content, as a `Content-Type` field states it: a
top-level type and a subtype, as in `text/html`, a subtype that may end in a suffix naming the
syntax beneath it, as `+json` does in `application/ld+json`, and parameters, as in
`charset=utf-8`. Three RFCs define it:

- [RFC 6838](https://www.rfc-editor.org/rfc/rfc6838) gives the names. A type, a subtype and a
  suffix are each a `restricted-name`.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110), section 8.3.1, gives the field's form and
  its parameters.
- [RFC 6839](https://www.rfc-editor.org/rfc/rfc6839) gives the structured syntax suffix.

ltr8-http reads the value of a field, and no field: it finds no `Content-Type` in a message, and it
does no content negotiation.

## What it includes

- **A media type**, a value of the library's own. It answers its type and its subtype, in lower
  case; its parameters by name, in the order of their names and no name twice; one parameter's
  value, by its name in any case; and its structured syntax suffix, the text after the subtype's
  last `+`, which is empty where the subtype ends in `+` and absent where it holds none.
- **Equality** of two media types, which holds between every spelling of one.
- **A read of a text**: one that raises a refusal, one that answers whether the text is a media
  type, and in most ports one that answers nothing where it refuses.
- **The canonical text**, the one text the library writes for a media type.
- **Whether a name is a `restricted-name`**: a type, a subtype or a suffix judged on its own.
- **A parser with options**: the least and the greatest length of a text, whether parameters are
  allowed, the types admitted and the suffixes admitted. A parser also says which of its options a
  media type a caller already holds breaks.
- **Two refusals**: a text that is no media type, with a reason and an index; and a text of a length
  the options refuse, or a media type they refuse, with the option it breaks.

## What every implementation does

Each implementation keeps the same contract, which the hub's conformance suite of 3,159 cases
states: it refuses the texts the others refuse, and reads the same media type from the texts they
read.

- **The names are RFC 6838's.** A type and a subtype are each 1 to 127 characters, the first a
  letter or a digit, each other a letter, a digit or one of `! # $ & - ^ _ . +`. That is narrower
  than the `token` RFC 9110 alone would read. The first `/` ends the type, so a second `/` is a
  character of the subtype, and is refused.
- **The parameters are RFC 9110's.** A `;` may have spaces and tabs about it, and a parameter is a
  token name, `=`, and a token or a quoted string. A parameter may be empty, so `text/plain;` and
  `text/plain;;a=b` are media types. A parameter's name is a token of any length, so `title*` is a
  name like any other.
- **Everything outside that is refused.** A character beyond ASCII is refused wherever it stands, in
  a quoted value or escaped there too: the library does not read RFC 9110's `obs-text`. So are a
  parameter named twice, its names compared without ASCII case (RFC 6838 section 4.3), a media
  range such as `text/*` or `*/*`, which is `Accept`'s pattern and no media type, a parameter with
  no value, and whitespace that ends the text after no `;`.
- **Every spelling of a media type is one value.** The type, the subtype and the parameters' names
  are in lower case, and so is the value of `charset`, which RFC 9110 section 8.3.2 makes
  case-insensitive. A quoted value is read to the characters it stands for, and the parameters stand
  in the order of their names. Every media type is one a parse could give: the Java's
  `MediaType.of`, which builds one from its parts, judges them as a parse would.
- **A media type is written in one canonical text**: the type, `/`, the subtype, and for each
  parameter `;`, the name, `=` and the value, a token where it is a non-empty run of token
  characters and otherwise a quoted string with `"` and `\` escaped, with no whitespace. The RFCs
  choose no spelling, so this one is the library's. It reads back as the same media type, and is
  never longer than the text it was read from.
- **A refusal says why and where.** It carries one of fourteen reasons, from `NO_SLASH` to
  `DUPLICATE_PARAMETER`, and the index of the fault, which every reason but `NO_SLASH` has. A text
  that breaks two rules is refused for the first in one order: the `/`, a media range, the type by
  its length and then its characters, the subtype the same way, then each parameter from the left.
  The reason, the index and the option named are the same in every port; the message is each
  port's own. A refusal holds nothing of the text, in a field or in its message, so it can be
  logged: a refusal by an option holds no media type, and the parser's `violation` (`Violation` in
  the Go) names the option that a media type breaks.
- **A text is bounded before it is read.** A media type longer than 1,024 code points is
  refused before any of it is read, whatever else is wrong with it, by a refusal that names the
  option and no index. A caller raises the limit to 8,192 at most, and may set a least length. The
  length is of the text as it is written, its whitespace and its quoting with it. The limits are the
  library's: RFC 9110 bounds no field value, and RFC 6838 only a name. A longer text takes a parser
  of one's own.
- **Options are judged once the text is a media type**, in a fixed order: whether parameters are
  allowed, then the types, then the suffixes, and the refusal names the first broken. A suffix
  admits a subtype that is it or ends in `+` and it, so `json` admits `application/json` and
  `application/problem+json`. A list is a set, its names compared without ASCII case. Options that
  admit nothing, such as an empty list or a greatest length of 0, make no parser.
- **The library reads by itself.** A text is each language's own, and a media type is a small
  type of the library's. No port hands a text to its host: of the 1,215 texts of the suite that
  are no media type, Go's `mime` takes 330 and Python's `email.headerregistry` 423, and neither says
  why or where it refuses one.
- **It does not do more than read and write the value.** It knows no registry, so any type, subtype
  and parameter of the grammar is read. It joins and decodes no parameter of RFC 2231: `title*` is
  read as written.
- **It has one dependency, of the same family.** Each port depends on ltr8-unicode-units, which
  counts a text's code points, and on nothing else outside its standard library. The Rust needs
  `alloc` and not the standard library.

## Where the implementations differ

The contract is the same; its spelling follows the language. The hub
[lists every difference](https://github.com/ltr8-io/ltr8-http/blob/main/docs/differences.md).

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| A media type | `MediaType`, a final class | `MediaType`, frozen plain data under a branded type | `MediaType`, an immutable, hashable class | `MediaType`, a struct whose fields are not exported | `MediaType`, a struct whose fields are private |
| Read a text | `MediaType.parse(text)` | `parseMediaType(text)` | `MediaType.parse(text)` | `ParseMediaType(text)`, and an `error` | `MediaType::parse(text)`, a `Result` |
| Read, answering nothing where it refuses | `MediaType.tryParse(text)` → `Optional` | `tryParseMediaType(text)` → `undefined` | `MediaType.try_parse(text)` → `None` | | `.ok()` of the `Result` |
| Whether a text is one | `MediaType.isValid(text)` | `isValidMediaType(text)` | `MediaType.is_valid(text)` | `ValidMediaType(text)` | `MediaType::is_valid(text)` |
| Its parameters | `parameters()`, a sorted `Map<String, String>` | `mediaType.parameters`, a frozen array of `MediaTypeParameter` | `media_type.parameters`, a read-only mapping | `mediaType.Parameters()`, an `iter.Seq2[string, string]` | `media_type.parameters()`, an iterator of `(&str, &str)` |
| The canonical text | `toString()` | `mediaTypeText(mediaType)` | `str(media_type)` | `mediaType.String()` | `Display`, `media_type.to_string()` |
| Equality | `equals`, `hashCode` | `mediaTypesEqual(a, b)` | `==`, `hash` | `mediaType.Equal(other)` | `Eq`, `Hash` |
| A parser with options | `MediaType.parser()` … `build()` | `mediaTypeParser(options)` | `MediaTypeParser(max_length=..., types=...)`, each option by keyword | `NewMediaTypeParser(MediaTypeParserOptions{...})` | `MediaTypeParser::builder()` … `.build()` |
| A text that is no media type | `MediaTypeSyntaxException` | `MediaTypeSyntaxError`, a `SyntaxError` | `MediaTypeSyntaxError`, a `ValueError` | `*MediaTypeSyntaxError` | `MediaTypeParserError::Syntax` |
| A text or a media type the options refuse | `MediaTypeConstraintException` | `MediaTypeConstraintError`, a `RangeError` | `MediaTypeConstraintError`, a `ValueError` | `*MediaTypeConstraintError` | `MediaTypeParserError::Constraint` |
| The reasons | `NO_SLASH` … `DUPLICATE_PARAMETER` | the same, as strings | the same, as strings | `MediaTypeReasonNoSlash` … | `NoSlash` … |
| An index counts | UTF-16 units | UTF-16 units | code points | bytes | bytes |
| No index | -1 | absent | `None` | -1 | `None` |

Beside the spelling, a user meets these differences, none of which changes an answer:

- **What a text is.** The Java and the TypeScript read a string, and an index counts UTF-16 units.
  The Python reads a `str` and no `bytes`, and an index counts code points. The Go and the Rust have
  one read of a text and of octets that may be no UTF-8, and an index counts bytes. An index is the
  same in each where every character before it is ASCII. It parts for a media range alone, whose `*`
  is looked for before the type's characters are judged: `é/*` is refused at 2 by the Java, the
  TypeScript and the Python, and at 3 by the Go and the Rust.
- **No index.** A refusal for `NO_SLASH` has none. The Java and the Go answer -1, the TypeScript
  leaves the index absent, and the Python and the Rust answer `None`; in Python -1 would be an
  index, of the last character.
- **A part of a larger text.** The Java reads `from` and `to`, and the Python `pos` and `endpos`,
  as the standard library's `re` takes them; in each an index counts from the start of the whole
  text. The Go and the Rust read a slice, and theirs counts from the slice's start. The TypeScript
  has no read of a part.
- **Entry points in some ports alone.** The Java has a media type made from where its parts stand in
  a text, a read that hands those parts to the caller's own functions, and `HeldMediaTypes`, which
  answers a held instance for each of a fixed set of media types. The TypeScript has
  `mediaTypeOptionViolations`, every way options admit nothing, as data. The Go's `MediaType` is
  text to an encoder and from a decoder, by `MarshalText` and `UnmarshalText`, which reads to the
  default length of 1,024 code points. The Go and the Rust have no name for what a parser was made
  of.
- **Equality in the Go is `Equal`.** A `MediaType` there holds a slice, so `==` on two does not
  compile, and the zero `MediaType`, which no read gives, is the value beside an error. In the
  Python it is `==`, and two equal media types have one hash.

## Origin

ltr8-http was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values
include media types. It was prepared and confirmed inside TSON's Java and TypeScript
implementations, and moved into a repository of its own in December 2026; the Python, the Go and
the Rust were written from the hub. It knows nothing of TSON and is useful without it.
