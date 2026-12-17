---
title: "@ltr8/uuid"
description: "@ltr8/uuid is a TypeScript library for UUIDs, the Universally Unique Identifiers of RFC 9562: values of 128 bits, written as 32 hexadecimal digits in five groups, whose version says how they were made."
source:
  repository: ltr8-uuid-typescript
  ref: "v1.0.0"
  path: README.md
---

`@ltr8/uuid` is a TypeScript library for UUIDs, the Universally Unique Identifiers of
[RFC 9562](https://www.rfc-editor.org/rfc/rfc9562): values of 128 bits, written as 32 hexadecimal
digits in five groups, whose version says how they were made.

It is the TypeScript port of the ltr8-uuid project, one library in several languages, whose hub
is [ltr8-io/ltr8-uuid](https://github.com/ltr8-io/ltr8-uuid). The documentation of the ltr8
libraries is published at https://ltr8.io.

The current release is 1.0.0, on npm:

```sh
npm install @ltr8/uuid
```

## Use

```ts
import {
  compareUuids,
  MAX_UUID,
  NIL_UUID,
  parseUuid,
  tryParseUuid,
  uuidEpochMilliseconds,
  uuidFromBytes,
  uuidRefusal,
  uuidToBytes,
  uuidVariant,
  uuidVersion,
} from '@ltr8/uuid';

const id = parseUuid('019B0E2A-7C00-7000-8000-000000000000'); // '019b0e2a-7c00-7000-8000-000000000000'
uuidVariant(id); // 'IETF'
uuidVersion(id); // 7
uuidEpochMilliseconds(id); // 1765469223936
uuidFromBytes(uuidToBytes(id)) === id; // true
compareUuids(NIL_UUID, MAX_UUID); // -1

tryParseUuid('019b0e2a'); // undefined
uuidRefusal('019b0e2a-7c00-7000-8000-00000000000'); // { reason: 'LENGTH', index: 35 }
```

A `Uuid` is its text in lower case, a string under a type of its own, so two are the same UUID
exactly when they are `===`, one is a key of a `Map` as it stands, and sorting them as strings is
the order of their octets. A read takes a string, or the text's octets as a `Uint8Array`.

A version is of the variant `IETF` alone, the layout RFC 9562 defines, and `uuidVersion` answers
`undefined` for any other, the nil and the max UUID included. `uuidTimestamp` answers the time a
UUID of version 1, 6 or 7 carries, and `undefined` for one that carries none.

A parser admits only some variants or versions:

```ts
import { uuidParser } from '@ltr8/uuid';

const random = uuidParser({ versions: [4] });
random.isValid('f81d4fae-7dec-41d0-a765-00a0c91e6bf6'); // true

const refusal = random.refusal('019b0e2a-7c00-7000-8000-000000000000');
if (refusal !== undefined && 'constraint' in refusal) {
  refusal.constraint; // 'VERSIONS'
}
```

No UUID is made here: there is no clock, no randomness and no hashing. `crypto.randomUUID()` makes
one of version 4.

## What it refuses

The text is RFC 9562 §4's: 32 hexadecimal digits of either case in groups of 8, 4, 4, 4 and 12 with
a hyphen between. No brace, no `urn:uuid:` and no text without its hyphens is read.

A text refused is a `UuidSyntaxError`, a `SyntaxError`, with a `reason` and an `index`, which counts
UTF-16 units of a string and octets of a `Uint8Array`:

| `reason`    | What is wrong                                               | `index`                                    |
| ----------- | ----------------------------------------------------------- | ------------------------------------------ |
| `DIGIT`     | a character that is no hexadecimal digit, where one belongs | that character                             |
| `SEPARATOR` | a character other than a hyphen, where one belongs          | that character                             |
| `LENGTH`    | the form is kept so far as it goes, and is not 36 long      | where the text ends, or the 37th character |

A minor version may add a reason; a caller that matches every reason keeps a default case.

A UUID that a parser's options refuse is a `UuidConstraintError`, a `RangeError`, with the
`constraint`, the option that refused it. A minor version may add a constraint; a caller that
matches every constraint keeps a default case. `uuidRefusal`, and a parser's `refusal`, answer the
same as frozen data and make no error; `tryParseUuid` and `isValidUuid` throw nothing, whatever
they are given.

Either is a `UuidParserError`, the type `UuidSyntaxError | UuidConstraintError`, and
`isUuidParserError(e)` tells one from anything else thrown, such as the `RangeError` of options no
parser can be made with. `instanceof` narrows over the union. A minor version may add a kind of
refusal, as it may a reason, so a caller that matches every kind keeps a default case.

```ts
try {
  parser.parse(text);
} catch (e) {
  if (!isUuidParserError(e)) throw e;
  if (e instanceof UuidSyntaxError) {
    e.reason; // 'LENGTH', 'SEPARATOR' or 'DIGIT'
  } else if (e instanceof UuidConstraintError) {
    e.constraint; // 'VARIANTS' or 'VERSIONS'
  }
}
```

A refusal holds nothing of the input, and is safe to log. Its message states the reason, the index
and, for `LENGTH`, the length found, or the option that refused; no message, field or cause holds a
character or an octet of the text, nor the UUID a constraint refused, its variant or its version. A
caller that shows its text quotes it itself, with `@ltr8/unicode-units`' `quote`, and one that
wants the UUID a constraint refused reads it with `parseUuid`.

## Requirements

- Node 24 or later, or a current browser. The library uses no Node built-in and no DOM API.
- One dependency, `@ltr8/unicode-units`, of the same family, which counts a text in code points.
  Nothing outside the family.
- ESM and CommonJS builds, with type declarations for each. `uuidToBytes` returns
  `Uint8Array<ArrayBuffer>`, which the declarations need TypeScript 5.7 or later for.

## Building

```
./scripts/fetch-references.sh    # the conformance suite the tests read, from the hub
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build            # tsup: ESM, CommonJS and declarations into dist/
npm run check:package    # publint and are-the-types-wrong over the packed archive
npm run smoke            # packs, installs into a throwaway project, imports it both ways
```

## Issues and contributions

Every port of the project answers the same questions. The ports agree on `MAJOR.MINOR`, and the
patch is each port's own: every port at one `MAJOR.MINOR` has the same surface and gives the same
answers, but for the
[differences the hub lists](https://github.com/ltr8-io/ltr8-uuid/blob/main/docs/differences.md).

A problem with this library, or with the project, is reported at the hub's
[issues](https://github.com/ltr8-io/ltr8-uuid/issues), whichever port it concerns. Pull requests
are not accepted here: the ports must answer alike, so a change is made by the project across
every port at once, from an issue at the hub, which a pull request to one port cannot do. The
hub's [CONTRIBUTING.md](https://github.com/ltr8-io/ltr8-uuid/blob/main/CONTRIBUTING.md) gives the
policy in full.

## Origin

`@ltr8/uuid` is written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values
include UUIDs. It knows nothing of TSON and is useful without it.

## Licence

Copyright (c) 2026, [Litterat Pty Ltd](https://litterat.io).

Apache License 2.0; see [LICENSE](https://github.com/ltr8-io/ltr8-uuid-typescript/blob/v1.0.0/LICENSE).
