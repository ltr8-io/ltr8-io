---
title: I-Regexp
tagline: Interoperable regular expressions, matched in linear time.
summary: >-
  ltr8-iregex implements I-Regexp, the interoperable regular expression format of RFC 9485. It
  parses a pattern against the RFC's grammar, refuses everything outside it, and tests whether a
  whole string matches, in time linear in the input and with no backtracking.
description: >-
  ltr8-iregex implements I-Regexp (RFC 9485) in Java, TypeScript and Python: a pattern is checked
  against the RFC's grammar and matched against whole strings in linear time, with no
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

Each implementation keeps the same contract: it refuses the patterns the others refuse, and
matches the strings they match.

- **The grammar is RFC 9485's, and everything outside it is refused.** The escapes `\d`, `\w` and
  `\s`, back-references, `(?:` and lookaround, non-greedy quantifiers, character-class subtraction,
  Unicode blocks and an empty class are syntax errors, never reinterpreted. So are a range or a
  quantifier written out of order, such as `[z-a]` and `a{2,1}`.
- **Matching is whole-string, and by code point.** A pattern is never searched for within the
  input, `^` and `$` are ordinary characters, and `.` matches one supplementary character rather
  than half of a surrogate pair. An input holding a lone surrogate matches no pattern.
- **Matching is linear in the input.** A pattern is compiled once to an automaton that every match
  reuses, and no pattern makes matching worse than linear.
- **A pattern is bounded where it is parsed.** An automaton holds at most 200,000 instructions and
  groups nest at most 1,000 deep; a pattern past either limit is refused when it is parsed, at the
  construct that crosses it.
- **A refusal says where and why.** It carries the position of the construct refused, counted in
  code points, and a description. Its message can be logged whatever the pattern holds: a long
  pattern is cut to the part around the position, and control and bidirectional characters are
  shown escaped.
- **The Unicode data is the host's, or the caller's.** RFC 9485 names no Unicode version, and the
  library carries no table of its own, so `\p{..}` is answered by the runtime. A caller who needs
  two processes to agree passes a source of general categories, and both judge by it.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python |
| --- | --- | --- | --- |
| Parse a pattern | `IRegex.parse(pattern)` | `parseIRegex(pattern)` | `parse_iregex(pattern)` |
| Test a whole string | `IRegex.matches(input)` | `IRegex.matches(input)` | `IRegex.matches(text)` |
| A refusal | `IRegexSyntaxException` | `IRegexSyntaxError` | `IRegexSyntaxError`, a `ValueError` |
| A source of categories answers | a `Character.getType` constant | a two-letter alias, such as `'Lu'` | a two-letter alias, such as `'Lu'` |
| Unicode data, by default | the running JDK's | the host engine's | the running Python's `unicodedata` |

Each implementation's documentation gives its own figures for time and allocation.

## Origin

ltr8-iregex was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose schemas
constrain text with I-Regexp patterns. It was developed inside TSON's implementations and moved
out with its history, because it knows nothing of TSON and is useful without it.
