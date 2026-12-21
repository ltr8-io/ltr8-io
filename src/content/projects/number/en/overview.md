---
title: Numbers
searchTitle: JSON number and hex float parsing
tagline: A number's text, read in full to its form as written and its exact value.
summary: >-
  ltr8-number reads a number's text in full, against a grammar the caller sets, and gives the
  number's form as written and its exact value. Its plainest grammar is exactly JSON's number, from
  RFC 8259; switches admit a plus sign, a leading point, separators, radix prefixes and YAML's
  spellings of NaN and infinity, and C99's hexadecimal float has reads of its own.
description: >-
  ltr8-number reads number text in Java, TypeScript, Python, Go and Rust: JSON's number (RFC 8259),
  C99's hexadecimal float and YAML 1.2.2's special values, to exact integers and decimals and the
  nearest IEEE 754 float.
---

## What a number's text is

[RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) section 6 defines JSON's `number`: an optional
minus, an integer with no leading zero, then an optional fraction and exponent. It has no plus sign,
no leading point, no separators, and no NaN or infinity. Other standards define wider forms. C99,
ISO/IEC 9899:1999 ([WG14](https://www.open-std.org/jtc1/sc22/wg14/www/standards)), has the
hexadecimal floating constant, `0x1.8p3`, which
[IEEE 754-2019](https://standards.ieee.org/ieee/754/6210/) names for a hexadecimal significand. The
core schema of [YAML 1.2.2](https://yaml.org/spec/1.2.2/) spells NaN and the infinities `.nan` and
`.inf`.

ltr8-number reads all of these against one grammar, whose switches the caller sets. It keeps two
things apart. The **form** is the text as written: its digits, separators, radix and sign, each as
they stand. The **value** is the number, so `255` and `0xFF`, or `1_000` and `1000`, read to equal
values. A value is read exactly, or to the nearest IEEE 754 binary64 or binary32.

## What it includes

- **A grammar**, made from five switches, each off until it is set: a plus sign, a leading point
  (`.5`), `_` separators between digits, the radix prefixes `0x`, `0o` and `0b`, and the special
  values `.nan`, `.inf` and `.infinity`. With every switch off it is RFC 8259's `number`. It also
  takes the least and greatest length of a text.
- **The form of a number**: an integer, an integer with a radix, a float with its integer part,
  fraction and exponent as written, or a special value, each with its sign where one is written.
- **A rational**, `-6/4`, and **a complex number**, `3+4i` or `3-4.5i`, each read to its parts as
  written.
- **A scan**, for a tokenizer: where the number opening a larger text ends.
- **Typed reads**, made by a parser from a grammar: a signed 64-bit integer, an integer of any size,
  an exact decimal that keeps its digits as written (`1.50` is 150 and a power of ten of -2), and
  the nearest binary64 and binary32, of a number and of a hexadecimal float.
- **The options of a parser**: whether a decimal whose value is an integer, `1.0` or `1e3`, reads as
  one; whether a text that rounds to an infinity is refused; and the bounds `min`, `exclusive_min`,
  `max`, `exclusive_max` and a step, `multiple_of`.
- **A form read on to its value**: its integer and its exact decimal, and in some ports its nearest
  binary64, an exact fraction or an exact complex number.
- **A binary64 written as a token** that the grammar reads back to the same bits, NaN as `.nan` and
  the infinities as `+.inf` and `-.inf`; and an exact decimal written as a number of RFC 8259.
- **A refusal**: of a text, with a reason and an index; of a value or a length, naming the option it
  breaks; or of a value past a limit that no option moves, naming the limit.

## What every implementation does

Each implementation keeps the same contract, and the hub's conformance suite holds each to it.

- **The grammar is RFC 8259's until a switch widens it.** A separator stands between two digits,
  never first, last or doubled, and never beside a point, a prefix or an exponent's letter. A prefix
  and a special value are lower case, and `.nan` takes no sign. The hexadecimal float is C99's,
  narrowed: a lower-case `0x`, no suffix, and an optional sign. It needs no switch, and is never a
  `number`, so a read of a number refuses `0x1p0`. The rational and the complex forms are the
  library's own.
- **The whole text is read.** A text the grammar does not match in full is no number, never a prefix
  of one: `007`, `1.`, `1_`, `0X1F`, `.NaN` and `3e` are refused under every grammar. A digit is
  ASCII's alone, and a digit of another script is refused where it stands.
- **A refusal says why and where, and is of one of three kinds.** A text is refused as syntax for
  `CHARACTER`, a character that no text of the form goes on with, or `END`, a text that stops before
  its form is complete; a typed read adds `DECIMAL`, a decimal read as an integer, and
  `SPECIAL_VALUE`, NaN or an infinity read to a type that has none. Each carries an index into the
  text. A constraint names the option a value or a length breaks, and has no index. A limit is a
  bound that no option moves, and carries it: `RANGE`, a value its type does not hold, and
  `EXPONENT`, an exact decimal past decimal128's exponents. The kind, the reason, the index, the
  option and the limit are the same in every port; the message is each port's own. A later version
  may add a kind or a reason, so a caller keeps a default arm.
- **A text is bounded before it is read.** A text longer than 128 code points is refused for
  `MAX_LENGTH` before it is read, whether or not it is a number, unless the caller raises the limit,
  to 1,024 at most. A read to an integer holds the digits of the value written out to the same
  limit, so `1e127` is read and `1e128` refused. The limit is the library's and no standard's, and
  there is no way to ask for none: a longer text takes a parser of one's own. A scan holds no
  length, since it builds nothing. The limit bounds the text, and `max` the value.
- **A float is the nearest, rounded once.** A read to a binary64 or a binary32 answers the float
  nearest the text's exact value, ties to even. The nearest may be an infinity, from the point
  halfway between the greatest finite float and the next power of two, or a zero, each of the text's
  sign. With the option to refuse overflow, a finite text that rounds to an infinity is refused,
  for the constraint `REFUSE_OVERFLOW`; `.inf` is no overflow, and no text is refused for rounding
  to zero.
- **An exact decimal is held to decimal128's exponents.** The power of ten of its leading digit lies
  from -6,176 to 6,144, as IEEE 754 decimal128 holds it, subnormals included, and a value past
  either end is refused for `EXPONENT`. A zero is always read. A literal's length and a value's size
  are two bounds.
- **A bound judges the exact value, never the float.** `0.30000000000000001` is above a `max` of
  `0.3`, though its binary64 is `0.3`'s. The length is judged first, then the form, the overflow,
  the lower bound, the upper and the step. A bound or a step has at most 1,024 digits and a power of
  ten from -8,192 to 8,192, and options that admit no value make no parser.
- **The host's own types answer, where the language has them.** A binary64 and a binary32 are the
  language's floats. An integer of any size is Java's `BigInteger`, TypeScript's `bigint`, Python's
  `int` and Go's `*big.Int`, and an exact decimal Java's `BigDecimal` and Python's
  `decimal.Decimal`. Where the language has no exact decimal, TypeScript and Go define their own
  `Decimal`, and Rust takes the `bigdecimal` crate's `BigDecimal` and the `BigInt` it brings.
- **No binary128 or binary256.** The library reads to a binary64 and to a binary32, and to no other
  format of IEEE 754. `float128` and `float256` are not supported, and that is a decision on what
  the library is for: both are rare in data interchange, and call for handling of the caller's own,
  and none of the languages it is written in has a stable built-in type for either. In their place,
  the form of a number holds its text whole, whatever its exponent. Its exact decimal covers a
  binary128's range, which goes to about 1.19e4932, and not a binary256's.
- **Dependencies.** The Java, TypeScript and Go ports have one, ltr8-unicode-units, of the same
  family, which counts a text's code points. The Rust port has two: ltr8-unicode-units, and the
  [`bigdecimal`](https://crates.io/crates/bigdecimal) crate, which it exports as
  `ltr8_number::bigdecimal`; it needs `alloc` and not the standard library. The Python port has
  none, since a `str`'s length is its code points.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| Make a grammar | `NumberGrammar.builder()` … `build()` | `numberGrammar(options)` | `NumberGrammar(...)`, by keyword | `NewGrammar(GrammarOptions{...})` | `NumberGrammar::builder()` … `build()` |
| JSON's grammar | `NumberGrammar.JSON` | `JSON_NUMBER_GRAMMAR` | `NumberGrammar()` | `Grammar{}` | `NumberGrammar::JSON` |
| Read a number to its form | `grammar.parse(text)` | `grammar.parse(text)` | `grammar.parse(text)` | `grammar.Parse(text)` | `grammar.parse(text)` |
| Where a number ends | `grammar.scan(text, begin, end)` | `grammar.scan(text, from)` | `grammar.scan(text)` | `grammar.Scan(text)` | `grammar.scan(text)` |
| Make a parser | `NumberParser.builder(grammar)` … `build()` | `numberParser(options)` | `NumberParser(grammar, ...)` | `NewParser(grammar, ParserOptions{...})` | `NumberParser::builder(grammar)` … `build()` |
| A 64-bit integer | `parseLong` | `parseInt64` | `parse_int64` | `ParseInt64` | `parse::<i64>` |
| An integer of any size | `parseBigInteger` | `parseBigInt` | `parse_int` | `ParseBigInt` | `parse::<BigInt>` |
| The nearest binary64 | `parseDouble` | `parseNumber` | `parse_float` | `ParseFloat64` | `parse::<f64>` |
| The nearest binary32 | `parseBinary32`, a `float` | `parseBinary32`, a `number` | `parse_float32`, a `float` | `ParseFloat32`, a `float32` | `parse::<f32>` |
| A hexadecimal float | `parseHexFloat`, `parseHexFloat32` | `parseHexFloat`, `parseHexFloat32` | `parse_hex_float`, `parse_hex_float32` | `ParseHexFloat`, `ParseHexFloat32` | `parse_hex_float`, `parse_hex_float32` |
| An exact decimal | `parseBigDecimal`, the JDK's `BigDecimal` | `parseDecimal`, a `Decimal` of its own | `parse_decimal`, `decimal.Decimal` | `ParseDecimal`, a `Decimal` of its own | `parse::<BigDecimal>`, the `bigdecimal` crate's |
| An exact fraction | `Rational` | `Rational` | `fractions.Fraction` | `*big.Rat` | none |
| An exact complex number | `Complex` | `Complex` | `Complex` | none | none |
| A text refused | `NumberSyntaxException` | `NumberSyntaxError` | `NumberSyntaxError` | `*SyntaxError` | `NumberParserError::Syntax` |
| A value or length refused | `NumberConstraintException` | `NumberConstraintError` | `NumberConstraintError` | `*ConstraintError` | `NumberParserError::Constraint` |
| A value past a limit | `NumberLimitException` | `NumberLimitError` | `NumberLimitError` | `*LimitError` | `NumberParserError::Limit` |
| An index counts | UTF-16 units | UTF-16 units | code points | bytes | bytes |

Java, TypeScript and Python have a read that answers nothing where it refuses, `tryParse` or
`try_parse`, and Rust has `.ok()` of its `Result`; Go returns an `error` beside the value. The Go
and the Rust read bytes that may be no UTF-8, and the others read a string alone.

A few differences are on purpose, and the hub [lists every
difference](https://github.com/ltr8-io/ltr8-number/blob/main/docs/differences.md):

- **The TypeScript port rounds a binary32 twice.** It reads a text to the nearest binary64 and
  rounds that to the nearest binary32, since JavaScript's `Math.fround` is its only conversion to
  one. A few texts beside the point halfway between two binary32 values so read as the other of the
  two, and a text just below the point where a binary32 overflows reads as an infinity, or is
  refused for `REFUSE_OVERFLOW` under the option to refuse overflow. This holds until the port
  carries its own conversion.
- **The Go port reads a `MaxLength` of 0 as one not set**, and makes a grammar of the default, 128,
  where the other ports refuse to make one. A Go program states its options in a struct, whose
  fields are 0 until they are set.
- **An exact decimal is written in each port's own spelling.** Each writes a number of RFC 8259 that
  reads back to the same number: one times ten to the third is `1E+3` in Java and Python, `1e3` in
  Go, and `1000` in TypeScript and Rust.

Some ports have entry points the others lack, which the hub's [map of
names](https://github.com/ltr8-io/ltr8-number/blob/main/docs/surface.md) shows. Java and TypeScript
answer whether a text is a hexadecimal float, whatever its value. TypeScript alone reads a safe
integer, of -(2^53 - 1) to 2^53 - 1, and judges a value already read against a parser's options.

## Origin

ltr8-number was prepared and confirmed inside the Java and TypeScript implementations of
[TSON](https://tson.io) (Typed Schema Object Notation), whose values include numbers, and moved into
repositories of its own in December 2026. The Python, Go and Rust ports were written from the hub:
its contract, its conformance suite and its names for each question. The library knows nothing of
TSON and is useful without it.
