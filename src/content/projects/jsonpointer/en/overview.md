---
title: JSON Pointer
searchTitle: JSON Pointer (RFC 6901)
tagline: A place within a JSON document, read and written as text.
summary: >-
  ltr8-jsonpointer reads and writes JSON Pointer, the text of RFC 6901 that names one value within
  a JSON document. It reads a pointer and a URI fragment strictly, says why and where it refuses
  one, and writes a pointer's tokens back as either text.
description: >-
  ltr8-jsonpointer reads and writes JSON Pointer (RFC 6901) in Java, TypeScript, Python, Go and
  Rust: a pointer's text and its URI fragment, read strictly and refused with a reason and an
  index.
---

## What JSON Pointer is

A JSON Pointer, defined by [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901), is a string that
identifies one value within a JSON document: a sequence of reference tokens, each preceded by `/`,
in which `~0` stands for `~` and `~1` for `/`. `/foo/0` is the first element of the array that is
the member `foo`, and the empty string is the whole document.

Section 3 of the RFC gives a pointer's text, and section 6 its form as a URI fragment identifier:
the text in UTF-8, with every octet that RFC 3986's `fragment` does not admit percent-encoded, so
`/a b` is the fragment `/a%20b`. Section 4 says which token indexes an array:
`0`, or digits not led by `0`, and `-` for the element after the last.

ltr8-jsonpointer reads and writes pointers, and holds no document. Section 4's evaluation against a
document and section 7's error handling are an application's: a caller takes the tokens to its own
tree.

## What it includes

- **A pointer**, made by a read or from its tokens. It answers its tokens, decoded, and how many
  there are; itself without its last token, and with one more; and whether it is equal to another.
  The pointer of no token, the empty text, names the whole document.
- **A pointer's text**, read and written. A read raises a refusal, or answers whether the text is a
  pointer, and in most ports there is one that answers nothing where it refuses. Most ports also
  read the text's UTF-8 octets, and a part of a larger text.
- **A URI fragment identifier**, read and written by the same reads, without its `#`.
- **A parser of either form**, made with the least and the greatest length of a text it reads.
- **Three questions of a token**: whether it is an array index, its value, and whether it is `-`.
- **Two refusals**: a text that is no pointer or fragment, with a reason and an index; and a text of
  a length the options refuse, with the option. A token to write that is no text, such as one
  holding a lone surrogate, is refused where the language can hold one.

## What every implementation does

Each implementation keeps the same contract, which the hub's conformance suite of 3,903 cases
states: it refuses the texts the others refuse, reads the same tokens from the texts they read, and
writes the same text and fragment.

- **The text is section 3's.** It is empty, or each token after a `/`. In a token `~0` is `~` and
  `~1` is `/`, read from the left, so `~01` is the token `~1`. Every other character stands for
  itself, a control character, a space, `%`, `#` and every character beyond ASCII among them. A
  pointer has exactly one text, so the text written is the text read.
- **What is no text is refused**: a lone surrogate, and octets that are not well-formed UTF-8, such
  as an overlong form, an encoded surrogate, a code point past U+10FFFF or a sequence cut short.
  Section 3's grammar takes in the code points of the surrogates; refusing a lone one is the
  library's choice.
- **The fragment is RFC 3986's, without its `#`**: what a URI parser hands back as the fragment. A
  `#` is refused like any other character the grammar does not admit, so `#/foo` is refused at its
  first character. It admits the letters and digits of ASCII, ``-._~!$&'()*+,;=:@/?`` and `%`
  followed by two hexadecimal digits; a character beyond ASCII is refused, since the fragment is a
  URI's and not an IRI's. Any octet may be percent-encoded: `%2F` is a `/` that separates tokens,
  and `%7E30` and `~%30` are the escape `~0`.
- **A fragment is written with the fewest encodings**: each octet the grammar admits as itself, and
  every other as `%` and two upper-case hexadecimal digits. So the fragment written may differ from
  the one read; the tokens it reads to are the same.
- **A refusal says why and where.** It carries one of five reasons, `CHARACTER`, `PERCENT`,
  `ENCODING`, `START` and `ESCAPE`, and the index of the fault. A text is judged in layers, the
  fragment's grammar, then the encoding, then the pointer, and the refusal is the first in text
  order of the lowest layer that refuses. The reason and the index name the same place in every
  port, each counting in its own unit. A refusal holds no character of the text, so it is safe to
  log; a caller who shows the text quotes it itself.
- **A text is bounded before it is read.** A pointer's text is held to 1,024 code points by default,
  and a caller raises that to 8,192 at most; a fragment to 8,192, and at most 65,536. A least length
  may be set too. The length is of the text as it is written: `~0` counts two, and in a fragment
  `%C3%A9` counts six. A text past a limit is refused for that, whatever else is wrong with it, by a
  refusal that names the option and no index. The limits are the library's: RFC 6901 bounds no
  pointer, and RFC 3986 no fragment. A longer text takes a parser of one's own.
- **Making and writing are not limited.** A pointer made from its tokens may be written as a text
  longer than a read takes, and the questions of a token take no limit.
- **An array index is section 4's**: `0`, or ASCII digits not led by `0`, of any length. Its value
  runs from 0 to 2^53 - 1, the greatest integer every port holds exactly, JavaScript's number
  included; a larger index has no value. A host's own reader of an integer is not the test:
  Python's `str.isdigit` takes `007` and `٠`, and Rust's `parse::<u64>` takes `007` and `+1`.
- **The host's own type where it has one.** In the Go a pointer is the standard library's
  `jsontext.Pointer`, and the port adds as functions what that type lacks. Python's and Rust's
  standard libraries have none, and there, as in the Java and the TypeScript, a pointer is a small
  type of the library's.
- **It does not evaluate.** Beside section 4's evaluation and section 7's error handling, it leaves
  out section 5's JSON string form, which is the JSON string's own escaping, Relative JSON Pointer
  and JSON Patch.
- **It has one dependency, of the family.** Every port depends on
  [ltr8-unicode-units](https://ltr8.io/unicode-units), which counts a text's code points and judges
  its UTF-8, and on nothing else. The Python and the Go otherwise use their standard libraries
  alone, and the Rust needs `alloc` and not the standard library.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| A pointer | `JsonPointer`, a class holding its tokens | `JsonPointer`, its text under a branded type | `JsonPointer`, a class that does not change | `jsontext.Pointer`, the standard library's | `JsonPointer`, a struct that holds the text |
| Read a pointer's text | `JsonPointer.parse(text)` | `parseJsonPointer(text)` | `JsonPointer.parse(text)` | `Parse(text)`, and an `error` | `JsonPointer::parse(text)`, a `Result` |
| Read a fragment | `JsonPointer.parseFragment(text)` | `parseJsonPointerFragment(text)` | `JsonPointer.parse_fragment(text)` | `ParseFragment(text)` | `JsonPointer::parse_fragment(text)` |
| Its tokens | `pointer.tokens()`, a `List<String>` | `jsonPointerTokens(pointer)`, a `string[]` | `pointer.tokens`, a tuple | `pointer.Tokens()`, an iterator | `pointer.tokens()`, an iterator of `Cow<str>` |
| From tokens | `JsonPointer.of(...)` | `jsonPointerFromTokens(tokens)` | `JsonPointer(tokens)` | `FromTokens(tokens...)`, and an `error` | `JsonPointer::from_tokens(tokens)` |
| The fragment written | `pointer.fragment()` | `jsonPointerFragment(pointer)` | `pointer.fragment()` | `Fragment(pointer)`, and an `error` | `pointer.to_fragment()` |
| The parent of the pointer of no token | throws `IllegalStateException` | `undefined` | `None` | the pointer of no token | `None` |
| An array index's value | `JsonPointer.arrayIndex(token)`, -1 for none | `jsonPointerArrayIndex(token)`, `undefined` for none | `array_index(token)`, `None` for none | `ArrayIndex(token)`, and whether there is one | `array_index(token)`, `None` for none |
| A text that is no pointer | `JsonPointerSyntaxException` | `JsonPointerSyntaxError`, a `SyntaxError` | `JsonPointerSyntaxError`, a `ValueError` | `*ParseError` | `JsonPointerError::Syntax` |
| A length the options refuse | `JsonPointerConstraintException` | `JsonPointerConstraintError`, a `RangeError` | `JsonPointerConstraintError`, a `ValueError` | `*ConstraintError` | `JsonPointerError::Constraint` |
| An index counts | UTF-16 units of a string, octets of a `byte[]` | UTF-16 units of a string, octets of a `Uint8Array` | code points | bytes | bytes |

Beside the spelling, a user meets these differences, none of which changes an answer. The hub
[lists every difference](https://github.com/ltr8-io/ltr8-jsonpointer/blob/main/docs/differences.md).

- **What a text is.** The Java and the TypeScript read a string or its UTF-8 octets, and the Python
  a `str` alone. The Go and the Rust have one read of a text and of octets. An index is the same in
  each where every character before it is ASCII, as it always is in a fragment.
- **A part of a larger text.** The Java reads `from` and `to`, and the Python `pos` and `endpos`,
  and an index counts from the start of the whole text. The Go and the Rust read a slice, and an
  index counts from its start. The TypeScript has no read of a part.
- **A token that is no text.** The Java, the TypeScript and the Python refuse a token that holds a
  lone surrogate with their hosts' plain error for a wrong argument, which has no reason and no
  index. The Go refuses one that is no UTF-8 with a `*TokenError`. The Rust's token is a `str`,
  which is always UTF-8, so making a pointer there refuses nothing.
- **In the Go a value of the pointer's type may be no pointer**, since a conversion to
  `jsontext.Pointer` judges nothing. `Child` and `Fragment` judge their pointer first. A read there
  may answer the caller's own text, so a pointer read from a part of a larger text keeps the larger
  text in memory. The zero `Parser` panics where it reads.
- **Entry points in some ports alone.** The Go and the Rust have no read that answers nothing where
  it refuses: they answer an `error` and a `Result`. The Python has no answer of why and where a
  text is refused without raising: a caller catches the `JsonPointerParserError` that `parse`
  raises. The Java alone reads a text folded over its tokens with no pointer made, and writes the
  text and the fragment into a caller's array.

## Origin

ltr8-jsonpointer was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose tree
of values is addressed by JSON Pointers. It was prepared and confirmed inside TSON's Java and
TypeScript implementations, and moved into a repository of its own in December 2026; the Python,
the Go and the Rust were written from the hub. It knows nothing of TSON and is useful without it.
