---
title: I-Regexp
tagline: Interoperable regular expressions, matched in linear time.
summary: >-
  ltr8-iregex implements I-Regexp, the interoperable regular expression format of RFC 9485. It
  parses a pattern against the RFC's grammar, refuses everything outside it, and tests whether a
  whole string matches, in time linear in the input and with no backtracking.
description: >-
  ltr8-iregex implements I-Regexp (RFC 9485) in Java, TypeScript, Python, Go and Rust: a pattern is
  checked against the RFC's grammar and matched against whole strings in linear time, with no
  dependencies.
---

## What I-Regexp is

I-Regexp is a deliberately small dialect of regular expression: literals, `.`, character classes,
Unicode general categories (`\p{Lu}`), grouping, alternation and quantifiers. It has no captures,
back-references, lookaround or anchors, so every pattern is a regular language. That is what lets a
pattern written once mean the same thing to every implementation, and what lets this one match
without backtracking.

ltr8-iregex does one thing with a pattern: it says whether a whole string matches it. It does not
search within a string, capture groups or replace text, and it is not the host language's regular
expression engine, nor a wrapper around it. Those engines accept a large superset of I-Regexp and
match some shared constructs differently.

## What every implementation does

Each implementation keeps the same contract: it refuses the patterns the others refuse, at the same
position and with the same description and message, and matches the strings they match. The
implementations are compared to hold them to it: a conformance suite states the answer every one
must give, and a differential harness compares their answers with one another.

- **The grammar is RFC 9485's, and everything outside it is refused.** The escapes `\d`, `\w` and
  `\s`, back-references, `(?:` and lookaround, non-greedy quantifiers, character-class subtraction,
  Unicode blocks and an empty class are syntax errors, never reinterpreted. So are a range or a
  quantifier written out of order, such as `[z-a]` and `a{2,1}`.
- **Matching is whole-string, and by code point.** A pattern is never searched for within the
  input, `^` and `$` are ordinary characters, and `.` matches one supplementary character rather
  than half of a surrogate pair. Where a language's strings can hold a lone surrogate, as Java's,
  JavaScript's and Python's can, an input holding one matches no pattern and a pattern holding one
  is refused.
- **Matching is linear in the input.** A pattern is compiled once to an automaton that every match
  reuses, and no pattern makes matching worse than linear.
- **A pattern is bounded where it is parsed.** An automaton holds at most 200,000 instructions and
  groups nest at most 1,000 deep; a pattern past either limit is refused when it is parsed, at the
  construct that crosses it. Versions after 1.0.0 also limit a pattern's length, counted in bytes
  of UTF-8 in every language: 1,024 by default, which a caller may raise to 8,192. 1.0.0 has no
  such limit.
- **A refusal says where and why.** It carries the position of the construct refused, counted in
  code points, and a description. Its message can be logged whatever the pattern holds: a long
  pattern is cut to the part around the position, and control and bidirectional characters are
  shown escaped.
- **The Unicode data is the host's, or the caller's.** RFC 9485 names no Unicode version. Where
  the caller passes no source of general categories, `\p{..}` is answered from the host's own
  Unicode data, so choosing a runtime chooses the version. Rust's standard library has none, so the
  Rust implementation carries a table of Unicode 18.0 and judges by it whatever the compiler. A
  caller who needs two processes to agree passes a source of general categories, and both judge
  by it.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| Parse a pattern | `IRegex.parse(pattern)` | `parseIRegex(pattern)` | `parse_iregex(pattern)` | `iregex.Parse(pattern)` | `IRegex::parse(pattern)` |
| Test a whole string | `regex.matches(input)` | `regex.matches(input)` | `regex.matches(text)` | `re.Matches(s)` | `regex.matches(input)`, and `regex.matches_bytes(input)` for bytes |
| A refusal | `IRegexSyntaxException` | `IRegexSyntaxError` | `IRegexSyntaxError`, a `ValueError` | `*SyntaxError`, an `error` returned beside the result | `SyntaxError`, the `Err` of a `Result` as `IRegexError::Syntax` |
| A source of categories answers | a `Character.getType` constant | a two-letter alias, such as `'Lu'` | a two-letter alias, such as `'Lu'` | a two-letter alias, such as `"Lu"` | the enum `GeneralCategory`, such as `GeneralCategory::Lu` |
| Unicode data, by default | the running JDK's | the host engine's | the running Python's `unicodedata` | the Go release's package `unicode` | its own table, of Unicode 18.0 |
| A lone surrogate | refused in a pattern, and matches nothing in an input | refused in a pattern, and matches nothing in an input | refused in a pattern, and matches nothing in an input | cannot be held; a `string` that is no UTF-8 is refused as a pattern and matches nothing as an input | cannot be held: a `&str` is UTF-8 |
| Packaged as | the JPMS module `io.ltr8.iregex` | ESM and CommonJS builds, with type declarations | the typed namespace package `ltr8.iregex` | the package `iregex`, using only the standard library | the crate `ltr8_iregex`, `no_std` and needing `alloc` |

A Go or a Rust string cannot hold a lone surrogate, so the conformance suite lets those two skip
the cases that hold one; every other case is answered alike by all five. The hub lists
[where the implementations differ on purpose](https://github.com/ltr8-io/ltr8-iregex/blob/main/docs/differences.md),
and none of those differences changes a refusal, nor a match judged by a source of categories that
answers well.

Each implementation's documentation gives its own figures for time and allocation.

## Origin

ltr8-iregex was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose schemas
constrain text with I-Regexp patterns. Its Java and TypeScript implementations were developed
inside TSON's and moved out with their history, because it knows nothing of TSON and is useful
without it.
