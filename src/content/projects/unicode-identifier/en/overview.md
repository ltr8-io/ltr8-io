---
title: Unicode Identifiers
tagline: Valid names, one spelling each, and no look-alikes.
summary: >-
  ltr8-unicode-identifier validates names written in Unicode. It says whether a string is a valid
  identifier, puts text into a form in which two spellings of one name are equal, and finds names
  that look alike.
description: >-
  ltr8-unicode-identifier validates names written in Unicode, in Java: identifier syntax
  (UAX #31), normalization (UAX #15), and confusable and mixed-script detection (UTS #39), with
  no dependencies.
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
- **Which form do I compare in?** NFC, NFD, NFKC, NFKD and `NFKC_Casefold`, each applied to text
  or asked of it.
- **Does this name read like another?** Two strings are confusable exactly when their skeletons
  are equal, and a set of names can be checked as it grows.
- **Should this character be in a name at all?** The General Security Profile drops obsolete,
  technical and limited-use characters.
- **Does this text mix scripts?** A restriction level, from ASCII-only to unrestricted, judges how
  the scripts of one name combine.

## Unicode versions

Most properties are read from the runtime. The data that changes for characters that already
exist, which is UTS #39's two data files and the script extensions, is carried for a range of
Unicode versions, 15.0 to 18.0 in the Java implementation, so a caller can judge by the runtime's
version or force another. The implementation's documentation says exactly what a forced version
changes and what it leaves to the runtime.

## Origin

ltr8-unicode-identifier was written for [TSON](https://tson.io) (Typed Schema Object Notation),
whose names are identifiers under a profile and are checked for look-alikes. It was developed
inside TSON's Java implementation and moved out with its history, because it knows nothing of
TSON and is useful without it.
