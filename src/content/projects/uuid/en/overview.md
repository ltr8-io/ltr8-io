---
title: UUIDs
searchTitle: UUID parsing (RFC 9562)
tagline: One text form, read strictly, and what a UUID's bits mean.
summary: >-
  ltr8-uuid reads, writes and inspects UUIDs, the identifiers of RFC 9562. It reads the RFC's one
  text form and refuses every other, saying why and where, and answers a UUID's variant, its
  version and the time it carries. It makes no UUID.
description: >-
  ltr8-uuid reads, writes and inspects UUIDs (RFC 9562) in Java, TypeScript, Python, Go and Rust:
  one text form read strictly, the variant, the version and the time, on the platform's own UUID
  type.
---

## What a UUID is

A UUID is the Universally Unique Identifier of
[RFC 9562](https://www.rfc-editor.org/rfc/rfc9562): a value of 128 bits, written as 32 hexadecimal
digits in five groups, such as `017f22e2-79b0-7cc3-98c4-dc0c0c07398f`. Its variant says which
layout its bits follow, and within the layout the RFC defines, its version says how it was made:
from a time, from a name by hashing, or at random.

ltr8-uuid reads a UUID, writes it and says what its bits mean. It makes none: it has no clock, no
source of randomness and no hashing.

## What it includes

- **The value.** A UUID is the platform's own type where it has one built in, and the library
  defines none beside it. Where the platform has none, the port defines or takes one.
- **Reading a text.** The 36 characters of RFC 9562, read three ways: one that raises a refusal,
  one that answers nothing where it refuses, and one that answers whether the text is a UUID's. In
  most ports the same reads take the text's octets, or a part of a larger text.
- **Writing.** The text in lower case, and the 16 octets, the most significant first, both ways.
- **The Nil and the Max UUIDs**, all 128 bits 0 and all 128 bits 1.
- **The order** of UUIDs by their 16 octets as unsigned numbers, which is the order of their
  lower-case text.
- **The variant**, one of four: `NCS_COMPATIBLE`, `IETF`, `MICROSOFT_COMPATIBLE` and
  `RESERVED_FUTURE`.
- **The version**, 0 to 15, in the `IETF` variant alone.
- **The time** that a version 1, 6 or 7 carries, three ways: the timestamp field as the RFC lays it
  out, the time in whole milliseconds from 1970, and the time exactly.
- **A parser that admits some variants and versions alone**, and refuses a UUID of another.
- **Refusals.** A text that is no UUID is refused with a reason and an index. A UUID that a
  parser's options leave out is refused with the option that refused it and the UUID.

## What every implementation does

Each implementation keeps the same contract: the ports are held to one conformance suite, and
answer alike.

- **One text form is read, and every other is refused.** A UUID is exactly 36 characters: groups
  of 8, 4, 4, 4 and 12 hexadecimal digits separated by single hyphens, the digits in either case.
  Braces, a `urn:uuid:` prefix, the 32 digits without hyphens, a space before or after, and a digit
  of another script are refused. A digit is ASCII `0` to `9`, `a` to `f` or `A` to `F`.
- **A refusal says why and where.** Its reason is one of three, `DIGIT`, `SEPARATOR` or `LENGTH`,
  and it always names an index. The characters are judged from the first, before the length, and
  a text is refused at the first one out of place: `1-2-3-4-5` for a digit at index 1, and a text
  that starts with a brace or with `urn:uuid:` for a digit at index 0. The length is refused only
  where every character up to the 36th is in place: at the end of a shorter text, and at index 36
  of a longer one. Every character before an index is ASCII, so the index is the same in every
  port, whatever unit it counts. The message is each port's own.
- **The form bounds the length.** No option limits the length of a text. The first 37 characters
  fix a refusal's verdict, reason and index, and a port may read the rest to state the text's
  length in code points.
- **The value is the platform's.** `java.util.UUID`, Python's `uuid.UUID` and Go's `uuid.UUID`
  each hold any 128 bits, and the ports answer with them, adding what they lack as functions over
  them. Rust's standard library has no UUID type, and its port takes the `uuid` crate's `Uuid`.
  JavaScript has none, and the TypeScript port defines `Uuid`, the lower-case text under a branded
  type.
- **The version is answered in the `IETF` variant alone.** In any other variant, the Nil and the
  Max UUIDs among them, those four bits are no version, and none is answered. Within the variant
  the field is answered as it is, also where the RFC gives it no meaning: 0, and 9 to 15.
- **The time is read as UTC, for versions 1, 6 and 7.** Versions 1 and 6 count 100-nanosecond
  intervals from 1582-10-15T00:00:00Z, and their milliseconds are rounded toward the past. Version
  7 counts milliseconds from 1970-01-01T00:00:00Z, and is read to the millisecond. The exact time
  is of a type that holds every one: a version 7 goes to the year 10889.
- **Where RFC 9562 contradicts itself, the ports agree on one answer.** A version 1 reads its
  `time_high` as the highest 12 bits of the timestamp, as the test vector of Appendix A.1 has it.
  A first digit `0` of the fourth group is `NCS_COMPATIBLE`, the variant whose row of Table 1
  includes the Nil UUID.
- **A parser's options are lists.** `variants` admits a UUID of a variant it holds, and is judged
  first; `versions` admits a UUID of the `IETF` variant whose version it holds. A list that is
  empty, a version outside 0 to 15, or `versions` beside `variants` that lack `IETF`, admit nothing,
  and make no parser.
- **No UUID is generated**, of any version, and no other text form is read or written.
- **One dependency is outside the ltr8 family, in Rust.** The Java, TypeScript and Go ports depend
  on ltr8-unicode-units, which counts the code points of a text that a refusal states. The Python
  depends on nothing outside its standard library. The Rust port depends on the `uuid` crate, for
  its type, and needs neither the standard library nor `alloc`.

## Where the implementations differ

The contract is the same; its spelling follows the language. The hub
[lists every difference](https://github.com/ltr8-io/ltr8-uuid/blob/main/docs/differences.md).

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| A UUID | `java.util.UUID` | `Uuid`, its lower-case text under a branded type | `uuid.UUID` | `uuid.UUID` | `Uuid`, the `uuid` crate's |
| Read a text | `Uuids.parse(text)` | `parseUuid(text)` | `parse_uuid(text)` | `Parse(text)`, and an `error` | `parse(text)`, a `Result` |
| Whether a text is a UUID's | `Uuids.isValid(text)` | `isValidUuid(text)` | `is_valid_uuid(text)` | `Valid(text)` | `.is_ok()` of the `Result` |
| A parser of some variants and versions | `Uuids.parser().variants(..).versions(..).build()` | `uuidParser({ variants, versions })` | `UuidParser(variants=..., versions=...)` | `NewParser(ParserOptions{Variants: ..., Versions: ...})` | `UuidParser::builder().variants(&[..]).versions(&[..]).build()` |
| The variant | `Uuids.variant(uuid)` | `uuidVariant(uuid)` | `uuid_variant(value)` | `VariantOf(id)` | `variant(id)` |
| The version | `Uuids.version(uuid)` | `uuidVersion(uuid)` | `value.version`, the standard library's | `VersionOf(id)` | `version(id)` |
| The time, exactly | `Uuids.timestampInstant(uuid)`, an `Instant` | `uuidTimestamp(uuid)`, a `UuidTimestamp` | `uuid_unix_nanos(value)`, an `int` | `TimeOf(id)`, a `time.Time` | `unix_nanos(id)`, an `i128` |
| The order of the octets | `Uuids.OCTET_ORDER` | `compareUuids(a, b)` | `<` | `id.Compare(other)` | `Ord` |
| A text refused | `UuidSyntaxException`, an `IllegalArgumentException` | `UuidSyntaxError`, a `SyntaxError` | `UuidSyntaxError`, a `ValueError` | `*ParseError` | `UuidError::Syntax` |
| A UUID the options refuse | `UuidConstraintException`, an `IllegalArgumentException` | `UuidConstraintError`, a `RangeError` | `UuidConstraintError`, a `ValueError` | `*ConstraintError` | `UuidError::Constraint` |
| An index counts | UTF-16 units, or octets | UTF-16 units, or octets | code points | bytes | bytes |

None of the differences on purpose changes an answer. Those a user meets:

- **The order is a comparator in Java.** `java.util.UUID.compareTo` compares the two halves as
  signed numbers, and cannot be changed, so a sort that should follow the octets is given
  `Uuids.OCTET_ORDER`. The other ports order by the octets as they stand.
- **A part of a larger text is read as each language reads one.** The Java takes `from` and `to`,
  and refuses a range outside the text. The Python takes `pos` and `endpos`, as its `re` does, and
  holds each to the text. In both an index counts from the start of the whole text. The Go and the
  Rust take a slice, whose start an index counts from. The TypeScript has no read of a part.
- **The Python reads no octets.** Its text is a `str`, and bytes are a `TypeError`.
- **The host's own version answers in every variant in Java and Rust.** `java.util.UUID.version()`
  and the crate's `get_version_num` give a number outside the `IETF` variant, where the library
  answers none. Python's `UUID.version` answers as the library does, and Go's `uuid` has none.
- **Some entry points are not in every port.** A refusal answered as data, with nothing raised, is
  in every port but the Python, which raises and has beside that a read that answers `None`. The
  judgement of a UUID already read by a parser's options, `violation`, is in the Java and the
  TypeScript alone. The Go and the Rust have no name for a parser's options.
- **In Go, two packages are named alike.** The standard library's `uuid.Parse` takes braces,
  `urn:uuid:` and the digits without hyphens, and has the signature of `uuids.Parse`, so a name
  that lacks its `s` compiles and takes the read that is not strict.
- **A version in Rust is a `u8`**, so a version below 0 or above 255 does not compile, and `build`
  refuses one from 16 to 255.

## Origin

ltr8-uuid was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values
include UUIDs. It was prepared and confirmed inside TSON's Java and TypeScript implementations, and
moved into repositories of its own in December 2026; the Python, Go and Rust ports were written
from the hub. It knows nothing of TSON and is useful without it.
