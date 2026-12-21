---
title: Unicode Units
searchTitle: UTF-8 validation and code point counting
tagline: Text counted, judged and quoted in Unicode's units.
summary: >-
  ltr8-unicode-units measures text in Unicode's units: code points, UTF-8 octets and UTF-16 units.
  It reads UTF-8 strictly, refuses what is not UTF-8 with a reason and an index, and quotes a
  refused text for a message. It is the base most of the other ltr8 libraries count length by.
description: >-
  ltr8-unicode-units counts and judges text in code points, UTF-8 octets and UTF-16 units, reads
  UTF-8 as the Unicode Standard judges it, and quotes refused text for a message, in Java,
  TypeScript, Python, Go and Rust.
---

## What Unicode's units are

A text is a sequence of code points, from U+0000 to U+10FFFF. A program holds it in an encoding
form, and section 3.9 of [the Unicode Standard](https://www.unicode.org/versions/latest/core-spec/chapter-3/)
defines the three: UTF-8, in one to four octets a code point, UTF-16, in one or two 16-bit units,
and UTF-32. [RFC 3629](https://www.rfc-editor.org/rfc/rfc3629) defines UTF-8 for the internet.

The same text has a different length in each. `é` is one code point, two UTF-8 octets and one
UTF-16 unit; `😀` is one code point, four octets and two units. Java and JavaScript index a string
in UTF-16 units, Go and Rust in octets, and Python in code points, so a length or a position that
one of them states is not what another counts.

Table 3-7 of the standard says which octets are well-formed UTF-8. An overlong form, an encoded
surrogate and a value past U+10FFFF are not. Where octets are ill-formed, section 3.9 divides them
into maximal subparts, each of which a decoder replaces with one U+FFFD.

## What it includes

- **Counting**: the code points in a text or in UTF-8 octets, the UTF-16 units of the text octets
  decode to, and the octets of a text's UTF-8.
- **Bounds**: whether a text or its octets hold more, or fewer, code points or octets than a
  limit, answered from the input's length alone wherever that settles it.
- **UTF-8**: octets decoded, checked or judged, refused with a reason (`INVALID_START`,
  `INVALID_CONTINUATION` or `TRUNCATED`) and the index of the sequence refused, and the length of
  its maximal subpart.
- **Lone surrogates**: the index of a text's first surrogate that is not half of a pair.
- **Indexes**: a position converted between code points and UTF-16 units, and between code points
  and UTF-8 octets, both ways.
- **Stepping**: the code point at, or before, a UTF-16 index, and the index of the next or the
  previous one.
- **Quoting**: a text, or octets, quoted for a message, and a code point named as `U+0041`.

## What every implementation does

The ports are held to one conformance suite, kept in [the project's
hub](https://github.com/ltr8-io/ltr8-unicode-units), of cases with stated answers. Where the
Unicode Standard gives the answer, the cases take it from Table 3-7 and section 3.9.

- **UTF-8 is judged one octet at a time**, from the left, against the range Table 3-7 gives each
  place. A sequence is refused at the first octet the table refuses, and the index is always the
  sequence's first octet.
- **A maximal subpart counts as one code point**, as a decoder that writes one U+FFFD for each
  would count it.
- **A byte order mark is kept.** Octets that begin `EF BB BF` decode to a U+FEFF at the start.
- **A lone surrogate counts three UTF-8 octets**, those of the U+FFFD an encoder writes in its
  place. A caller whose count must match what it writes looks for a lone surrogate first.
- **A limit below zero is answered, not refused**: every count is more than it, and none is fewer.
- **An index inside a character answers that character's start.** An index below zero or past the
  end is refused.
- **A quotation is the same in every port.** It is `"`, the first 40 code points, `...` where more
  follow, and `"`. A fixed set of code points is escaped as `\u0000` or `\u{10000}`: the controls,
  `"` and `\`, the line and paragraph separators, the surrogates, and every invisible character.
  The set does not change with the runtime's Unicode version, and a minor release may change it.
- **The host's own is used where it answers alike**, such as a strict UTF-8 decoder or a count of
  code points, and only where it is faster. Where it would answer differently, the port's own scan
  answers.

The library holds no Unicode data that changes between versions, and no port has a dependency.
Graphemes, normalization and case are [ltr8-unicode-identifier](/unicode-identifier/)'s.

The ports agree on a version's major and minor numbers. A minor or a major release changes what a
caller sees, and is made in every port together. A patch is one port's own fix, which changes
nothing of the surface and no answer of the suite, and moves no other port's number.

## Where the implementations differ

Each port takes and answers positions in its language's own index, so the unit an index counts
differs by language:

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| A string's index | UTF-16 unit | UTF-16 unit | code point | octet | octet |

The hub [lists every
difference](https://github.com/ltr8-io/ltr8-unicode-units/blob/main/docs/differences.md), and none
changes an answer. A Go `string` and a Rust `&str` cannot hold a lone surrogate, so those two ports
have nothing to find or count of one. Python's `str` holds surrogates as code points, so a high
surrogate followed by a low one is two lone surrogates there, where Java and TypeScript read one
pair. Go and Rust take no range of a text: a caller slices it. Python clamps a range to the text, as
its `re` does, where Java and TypeScript refuse one outside it. Rust's limits and indexes are
`usize`, which holds no value below zero. A Go `string` that is not UTF-8 is answered as the text
its octets decode to, each maximal subpart one code point. The steps through a text by UTF-16 index
are Java's and TypeScript's; the other ports loop over a text in their own language's way.

## Origin

The Java and TypeScript implementations were first written inside TSON's own, and moved into
repositories of their own. The library is the base of the family: most ports of the other ltr8
libraries depend on it to count a text's length in code points, and their callers quote a refused
text with it.
