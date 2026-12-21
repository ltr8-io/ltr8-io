---
title: Base Encodings
searchTitle: Base64, base32 and base16 (RFC 4648)
tagline: Octets carried as text, read strictly and written padded.
summary: >-
  ltr8-bytes reads and writes base64, base64url, base32 and base16, the base encodings of RFC 4648.
  It reads an encoding's alphabet and padding and nothing else, says why and where it refuses a
  text, and limits how many octets a text may hold before it reads any of it.
description: >-
  ltr8-bytes reads and writes base64, base64url, base32 and base16 (RFC 4648) in Java, TypeScript,
  Python, Go and Rust: strict reading, a reason and an index for each refusal, and no dependency
  outside the ltr8 family.
---

## What a base encoding is

The base encodings of [RFC 4648](https://www.rfc-editor.org/rfc/rfc4648) carry octets as text where
only text can go. Each writes a sequence of octets, of any length, as characters of a small
alphabet of ASCII letters, digits and signs, and reads that text back to the same octets. The value
is the octets; the text is how they travel.

The RFC defines five encodings, and ltr8-bytes reads and writes four of them: base64 (section 4),
base64url (section 5), base32 (section 6) and base16 (section 8). The fifth, base32 with the
extended hex alphabet of section 7, is not read.

## What it includes

- **The four encodings**, each named, and all four listed in the RFC's order.
- **The value**: the octets, as the language's own type. No type is defined for them.
- **Reading a text** to its octets, three ways: one that raises a refusal, one that answers nothing
  where it refuses, and one that answers whether the text is of the encoding. In most ports the
  same reads take a part of a larger text.
- **Writing octets** as the text of an encoding, padded.
- **A parser with lengths**: `length`, `min_length` and `max_length`, each a number of octets, and
  the option that a number of octets breaks, if any.
- **Refusals.** A text that is not of the encoding is refused with a reason and, where the reason
  names a position, an index. A text whose number of octets the options refuse is refused with the
  option and the count.

## What every implementation does

Each implementation keeps the same contract: the ports are held to one conformance suite, and
answer alike, but for one difference that the hub lists.

- **A text holds the encoding's alphabet and padding, and nothing else.** A space, a line break, a
  character beyond ASCII and a character of another alphabet are each refused, as RFC 4648 section
  3.3 requires. Base64 and base64url each refuse the other's two characters, `+` `/` and `-` `_`.
  Base32 is read in upper case only, and base16 in either case, mixed included.
- **Padding is required.** The last quantum of base64 and base64url is 4 characters, 3 and `=`, or
  2 and `==`. The run of `=` that ends a base32 text is 0, 1, 3, 4 or 6 long. Base16 has none.
- **The length is judged before any character.** The length of a text, in code points, is a whole
  number of the encoding's quanta: 4 characters in base64 and base64url, 8 in base32 and 2 in
  base16. So `éAAA` is refused for its first character, and not for its length.
- **A refusal says why and where.** Its reason is one of four: `LENGTH`, which names no index;
  `CHARACTER`, at the character outside the alphabet; `PADDING`, at the first `=` of padding that
  cannot end the text; and `TRAILING`, at the first character after the padding of base64 or
  base64url. Base32 gives no `TRAILING`, and base16 only `LENGTH` and `CHARACTER`. The reason and
  the index are the same in every port; the message is each port's own.
- **Bits beyond the last octet need not be zero.** RFC 4648 section 3.5 lets a decoder refuse
  them, and this library does not: `TR==` reads as the one octet that `TQ==` names.
- **Writing pads always**, writes base32 in upper case and base16 in lower case. Section 8's table
  writes base16 in upper case; the lower case is the library's choice.
- **A text of more than 16 MiB of octets is refused before it is read.** The default
  `max_length` is 16 MiB, 16,777,216 octets, and a caller raises it to 128 MiB, 134,217,728, at
  most. The number is counted from the size of the text and its padding, and the options are
  judged before the length of the text and before any character. A refusal names the option,
  `MIN_LENGTH`, `MAX_LENGTH` or `LENGTH`, judged in that order, and the count of octets. A `length`
  needs no `max_length` beside it, and a `min_length` above 16 MiB does. The limits are the
  library's and no standard's: more than 128 MiB takes a decoder of one's own. Writing is not
  limited.
- **Options that admit nothing make no parser**: one below 0 or above 128 MiB, a `min_length`
  above the `max_length`, set or not, and a `length` outside the two. A `max_length` or a `length`
  of 0 admits the empty text alone.
- **The types are the language's.** Each port takes its language's bytes and text, and defines a
  type for neither.
- **What it does not do.** Base32hex is not read. A text without its padding, a text broken into
  lines as MIME writes it, and a text with spaces are refused, not cleaned. No text past 128 MiB of
  octets is read.
- **Its one dependency is of the family.** The Java, TypeScript, Go and Rust ports depend on
  ltr8-unicode-units, which counts a text's code points. The Python depends on nothing outside its
  standard library. The Rust crate needs `alloc` and not the standard library.

## Where the implementations differ

The contract is the same; its spelling follows the language. The hub
[lists every difference](https://github.com/ltr8-io/ltr8-bytes/blob/main/docs/differences.md).

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| An encoding | `BytesEncoding.BASE64`, an enum | `'BASE64'`, a string | `"base64"`, a string | `octets.Base64`, an `Encoding` | `Encoding::Base64`, an enum |
| The octets | `byte[]` | `Uint8Array` | `bytes` | `[]byte` | `Vec<u8>` answered, `&[u8]` taken |
| Read a text | `encoding.parse(text)` | `parseBytes(text, encoding)` | `parse_bytes(text, encoding)` | `encoding.Parse(text)`, and an `error` | `encoding.parse(text)`, a `Result` |
| Whether a text is of the encoding | `encoding.isValid(text)` | `isValidBytes(text, encoding)` | `is_valid_bytes(text, encoding)` | `encoding.Valid(text)` | `encoding.is_valid(text)` |
| Write octets | `encoding.text(octets)` | `bytesText(octets, encoding)` | `bytes_text(octets, encoding)` | `encoding.Text(octets)` | `encoding.text(octets)` |
| A parser with lengths | `encoding.parser().length(n).minLength(n).maxLength(n).build()` | `bytesParser(encoding, { length, minLength, maxLength })` | `BytesParser(encoding, length=..., min_length=..., max_length=...)` | `NewParser(encoding, ParserOptions{Length: new(32)})`, and an `error` | `BytesParser::builder(encoding).length(n).min_length(n).max_length(n).build()` |
| A text refused | `BytesSyntaxException`, an `IllegalArgumentException` | `BytesSyntaxError`, a `SyntaxError` | `BytesSyntaxError`, a `ValueError` | `*ParseError` | `BytesError::Syntax` |
| A number of octets refused | `BytesConstraintException`, an `IllegalArgumentException` | `BytesConstraintError`, a `RangeError` | `BytesConstraintError`, a `ValueError` | `*ConstraintError` | `BytesError::Constraint` |
| The index of a `LENGTH` refusal | `-1` | absent | `None` | `-1` | `None` |
| An index counts | UTF-16 units, or octets | UTF-16 units | code points | bytes | bytes |

One difference on purpose changes an answer:

- **The Java port refuses a long base64 text as its host's decoder does.** For speed, it hands a
  base64 or base64url text of 24 characters or more, of a right length and a number of octets its
  options admit, to `java.util.Base64`; held as octets, it is a text of 64 octets or more. A text
  that decoder refuses is refused with the reason `DECODER`, which names no position. The verdict
  is the same as every other port's, and the entry points that scan the text themselves give the
  reason and the index.

Those that change no answer, and that a user meets:

- **What a text is differs, and with it what an index counts.** The number is the same wherever
  every character before the index is ASCII. It parts for base32's `PADDING` alone, which is
  judged before the characters ahead of it: `éAAAAA==` is refused at 6 by the Java, the TypeScript
  and the Python, and at 7 by the Go and the Rust.
- **A part of a larger text is read as each language reads one.** The Java takes `from` and `to`,
  and the Python `pos` and `endpos`, as its `re` does; in both an index counts from the start of
  the whole text. The Go and the Rust take a slice, whose start an index counts from. The
  TypeScript has no read of a part.
- **The TypeScript and the Python read no octets**: each reads a string alone.
- **The Go has an encoding that is none.** A read or a write with the zero `Encoding`, or with the
  zero `Parser`, panics: it is a fault of the program, and no refusal of a text.
- **Some entry points are not in every port.** A read that answers nothing where it refuses is in
  the Java, the TypeScript and the Python; the Go and the Rust answer an `error` and a `Result`. A
  refusal answered as data, with nothing raised, is in every port but the Python. The Go and the
  Rust have no name for what a parser was made of. Writing into the caller's array, and counting
  the characters or the octets from a size, are in the Java alone.
- **A parser answers its maximum as the port keeps it.** Where neither `max_length` nor `length`
  is set, the Java and the TypeScript answer the default, 16,777,216, and the Python `None`. Each
  parser admits the same texts.
- **A high surrogate followed by a low one may be two characters in Python**, whose `str` holds
  code points: two characters of three octets each, for the length and for a size. A Java `String`
  and a JavaScript string hold the pair as one character of four octets.

## Origin

ltr8-bytes was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values
include octets. It was prepared and confirmed inside TSON's Java and TypeScript implementations,
and moved into repositories of its own in December 2026; the Python, Go and Rust ports were written
from the hub. It knows nothing of TSON and is useful without it.
