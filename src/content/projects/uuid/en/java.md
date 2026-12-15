---
title: "ltr8-uuid"
description: "ltr8-uuid is a Java library for UUIDs, the Universally Unique Identifiers of RFC 9562: values of 128 bits, written as 32 hexadecimal digits in five groups, whose version says how they were made."
source:
  repository: ltr8-uuid-java
  ref: "e70bda5"
  path: README.md
---

ltr8-uuid is a Java library for UUIDs, the Universally Unique Identifiers of
[RFC 9562](https://www.rfc-editor.org/rfc/rfc9562): values of 128 bits, written as 32 hexadecimal digits in five
groups, whose version says how they were made.

It is the Java port of the ltr8-uuid project, one library in several languages, whose hub is
[ltr8-io/ltr8-uuid](https://github.com/ltr8-io/ltr8-uuid). The documentation of the ltr8 libraries is published at
https://ltr8.io.

The value is `java.util.UUID`, and this library defines no UUID type of its own. `UUID` is immutable, is equal by
its 128 bits and holds any 128 bits, so a type of this library's would carry nothing more, and would cost a conversion
wherever it met code that uses `UUID`. What the library adds are functions over `UUID`, in the class `Uuids`, for
what `UUID` lacks or answers otherwise: text read strictly to the RFC, from a `CharSequence`, whole or over a
range, or from a range of octets; the text written into the caller's buffer; the 16 octets both ways; their order; the
variant as a family; the version where the variant gives one; and the time of every time-based version. A
`UuidParser` admits only the variants and versions it is given, and a caller can decide what a parse builds and what
it does with a refusal. It makes no UUID: there is no clock, no randomness and no hashing here, so no version is
generated (see [What is not covered](#what-is-not-covered)).

## Requirements

- Java 21 or later: the jar is compiled with `--release 21`.
- JPMS module `io.ltr8.uuid`, exporting the package `io.ltr8.uuid`.
- No dependencies.
- Maven coordinates `io.ltr8:ltr8-uuid`. Nothing is released yet; `./gradlew publishToMavenLocal` installs
  `io.ltr8:ltr8-uuid:1.0.0-SNAPSHOT` in `~/.m2`:

  ```kotlin
  implementation("io.ltr8:ltr8-uuid:1.0.0-SNAPSHOT")
  ```

## A first look

```java
UUID id = Uuids.parse("017F22E2-79B0-7CC3-98C4-DC0C0C07398F");
id.toString();               // "017f22e2-79b0-7cc3-98c4-dc0c0c07398f": the JDK writes it in lower case
Uuids.variant(id);           // IETF
Uuids.version(id);           // OptionalInt[7]
Uuids.unixMillis(id);        // OptionalLong[1645557742000]
Uuids.timestampInstant(id);  // Optional[2022-02-22T19:22:22Z]
Uuids.toBytes(id);           // 16 octets: 0x01, 0x7f, 0x22, ...

Uuids.timestampInstant(Uuids.parse("919108f7-52d1-4320-9bac-f847db4148a8"));  // Optional.empty: version 4 has no time

UUID other = Uuids.parse("919108f7-52d1-4320-cbac-f847db4148a8");        // a Microsoft-compatible UUID
other.version();             // 4: the JDK answers the four bits whatever the variant
Uuids.version(other);        // OptionalInt.empty: outside the IETF variant they are no version

UUID high = Uuids.parse("80000000-0000-0000-0000-000000000000");
UUID low = Uuids.parse("7fffffff-ffff-ffff-ffff-ffffffffffff");
high.compareTo(low);                       // -1: the natural order compares the halves signed
Uuids.OCTET_ORDER.compare(high, low);      // 1: the order of the octets and of the text
new TreeSet<UUID>(Uuids.OCTET_ORDER);      // a set that iterates in that order
```

Text in any other form is refused when it is parsed:

```java
try {
    Uuids.parse("{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}");
} catch (UuidSyntaxException e) {
    e.reason();        // DIGIT
    e.index();         // 0
    e.getMessage();    // expected a hexadecimal digit at index 0 in "{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}"
}
Uuids.tryParse("{017f22e2-79b0-7cc3-98c4-dc0c0c07398f}");   // Optional.empty, and no exception made
Uuids.isValid("017f22e2-79b0-7cc3-98c4-dc0c0c07398f");      // true
```

## What it reads, and what it refuses

The text is RFC 9562's one form: exactly 36 characters, groups of 8, 4, 4, 4 and 12 hexadecimal digits in either
case, separated by single hyphens. Braces, a `urn:uuid:` prefix, the digits without hyphens, a space before or
after, a group shorter or longer than its place, and a digit of another script are refused with a
`UuidSyntaxException` naming the first character out of place, or for a text whose every character up to the 36th
is in place, `LENGTH` at its 37th character or at the end of a text that is short. `UUID.fromString` accepts some of
those, `1-2-3-4-5` among them.

Text is a `CharSequence`, read whole or over a range `[from, to)` of a larger one, or ASCII or UTF-8 octets, read over
a range `[from, to)` of a `byte[]`. Every index is into the caller's own buffer. Over octets an index counts octets;
every one before the refused character is ASCII, so it counts characters too.

The 16 octets are in RFC 9562's order, network order, the most significant first, the order of the text's digits.
Microsoft's mixed-endian GUID order, which reverses the octets of each of the first three groups, is not provided.

## Use

```java
UUID id = Uuids.parse("017F22E2-79B0-7CC3-98C4-DC0C0C07398F");          // UuidSyntaxException if not
Optional<UUID> maybe = Uuids.tryParse(text);
boolean isOne = Uuids.isValid(buffer, from, to);                         // a range of a larger CharSequence
UUID fromOctets = Uuids.parse(utf8, from, to);                            // a range of a byte[], read in place

int end = Uuids.writeText(id.getMostSignificantBits(), id.getLeastSignificantBits(), out, at);  // 36 octets at `at`
Uuids.writeText(most, least, builder);                                    // appended, lower case, no String made
end = Uuids.toBytes(id, out, end);                                        // the 16 octets at `end`
UUID again = Uuids.ofBytes(out, end - 16);

Uuids.version(id);                                                        // OptionalInt[7]
Uuids.unixMillis(id);                                                     // OptionalLong[1645557742000]
Uuids.timestampInstant(id);                                               // Optional[2022-02-22T19:22:22Z]
```

`writeText` writes RFC 9562's form in lower case, as `UUID.toString` does, from the two halves, so a caller holding
them builds no `UUID` to write one. Each writer into a `byte[]` returns the index after what it wrote, and refuses an
array too short from the offset with an `IndexOutOfBoundsException` before writing anything; a `StringBuilder` grows.

A configured parser admits only some variants or versions, and refuses the rest with a `UuidConstraintException`:

```java
UuidParser timeOrdered = Uuids.parser().versions(7).build();
timeOrdered.parse("017f22e2-79b0-7cc3-98c4-dc0c0c07398f");                // a UUID
timeOrdered.tryParse("919108f7-52d1-4320-9bac-f847db4148a8");             // Optional.empty(): version 4
```

`UuidParser.ANY` is the parser with no option set. An option set is the set it holds: an unset `variants` or
`versions` admits every UUID, and an empty one admits none, so no parser is built with it. A refusal names the option
that refused: `variants` first, then `versions`, which refuses a UUID of a variant other than `IETF`, that variant
alone having a version. A parser is immutable and safe to share between threads.

Options no parser can be built with are judged without building: `validate` calls the caller's `UuidOptionRefusal`
once for each violation, with the option, what is wrong with it, the other option where two conflict, and the
version out of range, so the caller words its own refusal from the values it set. Every violation is reported: an
empty `variants`, then an empty `versions`, then a version outside 0 to 15, in the order given, then `versions` with
`variants` that lack `IETF`. That last is a conflict of two lists that each hold something: where either is empty, the
empty list is reported and no conflict is. `build()` is `validate` with a refusal that throws
`IllegalArgumentException` at the first.

```java
List<String> wrong = new ArrayList<>();
Uuids.parser().variants(UuidVariant.NCS_COMPATIBLE).versions(4, 16).validate((option, violation, other, value) ->
        wrong.add(switch (violation) {
            case EMPTY -> option + " admits nothing";
            case OUT_OF_RANGE -> "no UUID has version " + value;
            case CONFLICT -> option + " conflicts with " + other;
        }));
// [no UUID has version 16, VERSIONS conflicts with VARIANTS]
```

## The caller's functions

The library scans and judges; the caller can decide what is built. `parse(text, value, refusal)` takes a
`UuidValue<T>`, which makes the result from the UUID's two 64-bit halves, and a `UuidRefusal<T>`, which answers text
not of the form (with the reason and the index `UuidSyntaxException` would carry) or a UUID the options refuse (with
the constraint and the two halves). Each receives the text and the range given, so a function that captures nothing
serves every call. A refusal returns the result or throws; what it returns is not judged again. The options are
judged before the value function is called, so a refused UUID is never built. `parse(text)` is this form with
`UUID::new` and `UuidRefusal.throwing()`; `tryParse`, `isValid` and `violation` take no function and state what the
options admit.

Use it to throw an exception of your own without the library's being built first, to return values you already hold,
or to read many texts through one parser with the functions bound once:

```java
// The caller's own exception: one exception per refusal, not two.
UuidRefusal<UUID> mine = new UuidRefusal<>() {
    public UUID syntax(CharSequence text, int from, int to, UuidSyntaxException.Reason reason, int index) {
        throw new BadRequest("not a UUID at " + index);
    }
    public UUID constraint(CharSequence text, int from, int to, UuidConstraintException.Constraint constraint,
            long most, long least) {
        throw new BadRequest("not a version 7 UUID");
    }
};
UUID id = timeOrdered.parse(text, UUID::new, mine);

// An interned value: the nil UUID is the instance held, and nothing is allocated for it.
UUID same = Uuids.parse(text, (most, least) -> most == 0 && least == 0 ? Uuids.NIL : new UUID(most, least),
        UuidRefusal.throwing());

// Bound once: an immutable reader, safe to share where its functions are.
UuidReader<UUID> reader = timeOrdered.reader(UUID::new, mine);
UUID read = reader.read(buffer, from, to);
```

`UuidRefusal.throwing()` throws `UuidSyntaxException` and `UuidConstraintException` exactly as `parse` does, so a
caller with a value function of its own keeps the library's exceptions. `constraint` throws the same unless it is
overridden, so where the parser has no option set, and refuses no UUID, the refusal is a lambda of `syntax` alone:

```java
UUID orNil = Uuids.parse(text, UUID::new, (refused, start, end, reason, index) -> Uuids.NIL);
```

Over octets the refusal is handed them as a `CharSequence` whose every character is the octet of its value, made
only for a refusal and only for the caller's own function.

## The public types

| Task                                   | Member                                                                                     |
|----------------------------------------|--------------------------------------------------------------------------------------------|
| Read a UUID's text                     | `Uuids.parse`, throwing `UuidSyntaxException`; `Uuids.tryParse`, `Uuids.isValid`           |
| Read a range, or octets                | each of those over `(CharSequence, from, to)` and over `(byte[], from, to)`                |
| Decide what is built and refused       | `Uuids.parse(text, UuidValue, UuidRefusal)`; `UuidParser.reader(value, refusal)`, a `UuidReader` |
| Admit only some variants or versions   | `Uuids.parser()`, a `UuidParser.Builder`; `UuidParser`, throwing `UuidConstraintException`  |
| Judge options without building         | `UuidParser.Builder.validate(UuidOptionRefusal)`                                           |
| Write the text into a buffer           | `Uuids.writeText(most, least, byte[], offset)`, `Uuids.writeText(most, least, StringBuilder)` |
| To and from the 16 octets              | `Uuids.toBytes(UUID)`, `Uuids.ofBytes(byte[])`, and each at an offset of a `byte[]`        |
| The variant, as a family               | `Uuids.variant(UUID)`, a `UuidVariant`                                                     |
| The version, where the variant has one | `Uuids.version(UUID)`, an `OptionalInt`                                                    |
| The time a time-based UUID carries     | `Uuids.unixMillis`, `Uuids.timestampField`, `Uuids.timestampInstant`                       |
| Order by the octets                    | `Uuids.OCTET_ORDER`, a `Comparator<UUID>`                                                  |
| The all-zero and all-one UUIDs         | `Uuids.NIL`, `Uuids.MAX`                                                                   |
| Why and where text was refused         | `UuidSyntaxException.reason()`, a `UuidSyntaxException.Reason`; `index()`                  |
| Which option refused a UUID            | `UuidConstraintException.constraint()`, a `UuidConstraintException.Constraint`; `uuid()`   |
| Write the text as a `String`           | `UUID.toString()`, the JDK's                                                               |
| The two 64-bit halves                  | `getMostSignificantBits()`, `getLeastSignificantBits()`, `new UUID(long, long)`, the JDK's |

`Uuids` is a class of static members and is never instantiated. `UuidVariant` has one constant for each of the four
families a UUID's layout can belong to: `NCS_COMPATIBLE`, `IETF`, `MICROSOFT_COMPATIBLE` and `RESERVED_FUTURE`.
`UuidSyntaxException.Reason` has three: `LENGTH`, `SEPARATOR` and `DIGIT`. `UuidConstraintException.Constraint` has
two, `VARIANTS` and `VERSIONS`, and `UuidOptionRefusal` names an option (`Option`) and what is wrong with it
(`Violation`: `EMPTY`, `OUT_OF_RANGE`, `CONFLICT`). `UuidValue`, `UuidRefusal` and `UuidOptionRefusal` are the
caller's functions.

## Conformance to RFC 9562

- **The text is the RFC's one form.** 36 characters: groups of 8, 4, 4, 4 and 12 hexadecimal digits, separated by
  single hyphens, the digits in upper case, lower case or both. Nothing else is accepted. `UUID.toString()` and
  `Uuids.writeText` write the same form in lower case.
- **The octets are in network order**, the most significant first, which is the order the RFC sets for every field
  and the order of the digits in the text.
- **The variant is read from the leading bits of the ninth octet**, the first digit of the fourth group: `0` to `7`
  is `NCS_COMPATIBLE`, `8` to `b` is `IETF`, `c` and `d` are `MICROSOFT_COMPATIBLE`, `e` and `f` are
  `RESERVED_FUTURE`. The RFC defines the layouts of `IETF` alone.
- **The version is the first digit of the third group**, 0 to 15, and is a version only where the variant is
  `IETF`, so `Uuids.version` answers it there alone, as it is: 1 and 6 hold a time counted from 1582, 7 a time
  counted from 1970, 3 and 5 are made from a name by hashing, 4 is random, 8 is for a layout of the maker's own, 2 is
  kept for DCE security, and 0 and 9 to 15 are answered though the RFC gives them no meaning.
- **The time is read for versions 1, 6 and 7 of the variant `IETF`**, each from its own layout. Versions 1 and 6
  hold the same 60-bit count of 100-nanosecond intervals since 1582-10-15T00:00:00Z: version 1 its lowest 32 bits
  first, then the next 16, then the highest 12 after the version digit; version 6 its highest 48 first, then the
  lowest 12. Version 7 holds a count of milliseconds since 1970-01-01T00:00:00Z in its first 48 bits.
- **`NIL` and `MAX`** are the UUIDs the RFC sets aside with all 128 bits 0 and all 128 bits 1. Neither is of the
  variant `IETF`: `NIL` is `NCS_COMPATIBLE` and `MAX` is `RESERVED_FUTURE`.
- **`OCTET_ORDER` orders by the octets as unsigned numbers**, which is the order of the lower-case text, the order
  the RFC designs versions 6 and 7 to sort in by time.

## Rules a newcomer meets

- **Parse with `Uuids`, never `UUID.fromString`.** `UUID.fromString` takes text the RFC does not:
  `UUID.fromString("1-2-3-4-5")` is `00000001-0002-0003-0004-000000000005`. `Uuids.parse` is strict: braces
  (`{...}`), a `urn:uuid:` prefix, the 32 digits without hyphens, a space or line break before or after, and a group
  shorter or longer than its place are all refused. A digit is ASCII `0`-`9`, `a`-`f` or `A`-`F` and nothing else:
  FULLWIDTH DIGIT ONE (U+FF11) and ARABIC-INDIC DIGIT ONE (U+0661), which `Character.digit` takes as digits, are
  refused.
- **Refusals are unchecked.** `UuidSyntaxException` and `UuidConstraintException` extend
  `IllegalArgumentException`. The characters are judged left to right, and the first one out of place is reported:
  `SEPARATOR` where a hyphen belongs (index 8, 13, 18 or 23) and something else is there, `DIGIT` where a hexadecimal
  digit belongs and something else, a hyphen included, is there. Only when every character up to the 36th is as
  required is the length judged, and refused as `LENGTH` at the end of a text shorter than 36 characters, or at index
  36, the 37th character, of a longer one. Every character before the index is ASCII, so the index is the same whether
  a language counts UTF-16 units, code points or UTF-8 octets, and the reason and index are the same in every port of
  this library. The message is for reading and may change.
- **A refusal's message can be logged whatever the text.** It quotes at most the first 40 code points, or
  40 octets where octets are read, each as the character of its value. It shows each control, format, line or paragraph
  separator and surrogate character, and `"` and `\`, as `\uXXXX`, or `\u{XXXXX}` beyond the Basic Multilingual Plane,
  so the text cannot break or forge a line of a log. Every other character is quoted as it is, and letters of a script
  written from right to left may still be shown in another order.
- **Write with `UUID.toString()`**, or with `Uuids.writeText` into a buffer of your own, which give the RFC's form in
  lower case whatever case was read.
- **Order with `Uuids.OCTET_ORDER`.** `UUID.compareTo`, the natural order, compares each 64-bit half as a signed
  number, and cannot be changed: it puts `80000000-0000-0000-0000-000000000000` before
  `7fffffff-ffff-ffff-ffff-ffffffffffff`, where the text and the octets put it after. A sort, a `TreeMap`, a
  `TreeSet` or a `sorted()` that should follow the octets is given `OCTET_ORDER`; one given nothing follows the
  natural order.
- **Read the time with `Uuids`, never `UUID.timestamp()`.** `UUID.timestamp()` throws
  `UnsupportedOperationException` for every version but 1, and for version 1 returns the raw count of 100-nanosecond
  intervals since 1582. `Uuids.timestampField` answers that field, in its own unit, for versions 1, 6 and 7;
  `Uuids.timestampInstant` the time exactly, as an `Instant`; and `Uuids.unixMillis` the time in whole milliseconds
  since 1970, for versions 1 and 6 the millisecond the time falls in, rounded toward the past. Each is empty for
  every other version and every other variant.
- **Read the variant with `Uuids.variant`.** `UUID.variant()` returns a number (2 for the IETF's variant);
  `Uuids.variant` returns the family, a `UuidVariant`.
- **Read the version with `Uuids.version`, not `UUID.version()`.** A version says how a UUID was made only within
  the IETF variant. `UUID.version()` answers the same four bits whatever the variant, so a UUID of another family
  can report a version it does not have: `919108f7-52d1-4320-cbac-f847db4148a8` is Microsoft-compatible, and
  `UUID.version()` says 4. `Uuids.version` is empty for every variant but `IETF`, `NIL` and `MAX` among them.
- **Any 128 bits are a UUID.** Nothing checks that the bits follow a layout: a version 7 whose time is in the future,
  or a version 0, is parsed, converted and ordered like any other, unless a `UuidParser` is told to admit only some
  versions.
- **The time is read as UTC.** RFC 9562 lets a maker of version 1 that has no UTC use its local time instead, which
  nothing in the UUID records. Version 7 is read to the millisecond: a finer fraction its maker may have put in the
  bits after the version is not read. Version 2, whose time the RFC does not lay out, has none here.
- **The halves are the JDK's.** `getMostSignificantBits()` is the first 8 octets and `getLeastSignificantBits()` the
  last 8, and `new UUID(most, least)` takes them in that order.
- **No array is shared.** `Uuids.toBytes(UUID)` returns a new array on each call, and `Uuids.ofBytes` reads the array
  it is given and keeps nothing of it.
- **`null` is refused** with a `NullPointerException` naming the argument. The options of a parser are the exception: a
  null given to the builder's `variants` or `versions`, or a list that holds a null, is refused as it is given, with a
  `NullPointerException` whose message is the JDK's, or which has none, so it may not name the argument.

## What a parse allocates

Bytes allocated per call, for `919108f7-52d1-4320-9bac-f847db4148a8`, refused with its last digit a `g`. **Beyond the
value** is what a successful call allocates and drops: its bytes less those of `new UUID(most, least)`. A
`tryParse`'s `Optional` (16 bytes) is counted beyond the value. For a form that returns a `boolean`, the figure is
everything it allocates. A thrown refusal is the exception, its message and its stack trace, most of it the stack
trace, which grows with the caller's stack: these were measured with the parse called from a frame 93 deep.

The text is read by index and never copied short of a refusal, so a whole text, a range `[from, to)`, a
`CharSequence` that is not a `String` and a range of octets cost the same on success; each is measured.

| Entry point | Returns | Beyond the value, on success | Refusal, throwing | Refusal, not throwing |
|---|---|---|---|---|
| `Uuids.parse` | `UUID` (32) | 0 | 3,184 | |
| `Uuids.tryParse` | `Optional<UUID>` | 16: the `Optional` | | 0 |
| `Uuids.isValid` | `boolean` | 0 | | 0 |
| `UuidParser.ANY.parse` | `UUID` (32) | 0 | 3,184 | |
| `UuidParser.ANY.tryParse` | `Optional<UUID>` | 16 | | 0 |
| `UuidParser.ANY.isValid` | `boolean` | 0 | | 0 |
| `versions(4, 7)` parser, `.parse` | `UUID` (32) | 0 | 3,128, version 1's `c232ab00-9414-11ec-b3c8-9f6bdeced846` | |
| the same parser, `.tryParse` | `Optional<UUID>` | 16 | | 0 |
| the same parser, `.isValid` | `boolean` | 0 | | 0 |
| `Uuids.parse(byte[], from, to)`, `UuidParser.parse(byte[], from, to)` | `UUID` (32) | 0 | 3,200; by a constraint 3,144 | |
| `tryParse(byte[], from, to)`, either | `Optional<UUID>` | 16 | | 0 |
| `isValid(byte[], from, to)`, either | `boolean` | 0 | | 0 |

A refusal thrown over octets costs 16 bytes more, the `CharSequence` it is handed. What is written into the caller's
buffer allocates nothing: `writeText` into a `byte[]`, `writeText` into a `StringBuilder` with room for the 36
characters, and `toBytes(uuid, destination, offset)`; `ofBytes(octets, offset)` allocates the `UUID` alone.

The caller's functions, per call (`Uuids.parse(text, value, refusal)` and the `versions(4, 7)` parser's) and bound
once (that parser's `reader(value, refusal).read`), each measured whole, ranged, over a `StringBuilder` and over a
range of octets; the version-1 text is the constraint refusal. A held value or sentinel is a `UUID` the function
holds in a static field, and the functions capture nothing.

| Functions | On success | Refusal of the text | Refusal by a constraint |
|---|---|---|---|
| `UUID::new`, `UuidRefusal.throwing()` | the `UUID` (32), nothing beyond | 3,184; over octets 3,200 | 3,128; over octets 3,144 |
| a value function returning a held `UUID`, a refusal returning a held sentinel | 0 | 0; over octets 16 | 0; over octets 16 |

Measured on JDK 25.0.2 (Oracle HotSpot, 64-bit, arm64), with compressed oops and class pointers and without compact
object headers, **in the interpreter** (`-Xint`). The interpreter allocates exactly what the bytecode does, the same
on every run; compiled code only allocates less, because C2's escape analysis removes an object, such as the
`Optional` a `tryParse` returns, at some call sites and not at others. So each figure is the most a call allocates,
a thrown refusal's at the depth of stack stated.

`UuidParseAllocationTest` holds these figures. All but a thrown refusal's are held exactly, on any JDK: zero where the
figure is zero, and otherwise the bytes of the same objects built by the test, the `UUID`, the `Optional` around it
or the view of the octets. A thrown refusal's figure is this JDK's own, and another JDK's stack trace is of another
size, so the test holds it to a ceiling a quarter above the figure. `./gradlew parseAllocation` runs it, and `test`
runs it.

## Speed

Every form reads the exact 36-character form first: the four hyphens, then the 32 digits through a table of
ASCII's hexadecimal digits. Anything that is not exactly that falls back to the scan of one character at a time,
which alone names a refusal's reason and index. `UUID.fromString` is not used: it takes a `String` alone, it builds
a `UUID` a caller's value function may not want, and off its own fast path it is lenient, taking
`+1234567-89ab-cdef-0123-456789abcdef`, so its answer is not this grammar's.

Nanoseconds a call, median of 14 timed runs over two JVMs, cycling through 1,024 distinct version-4 texts, JDK 25.0.2,
Apple M3 Max, JIT warmed, with the JDK's own call beside each where it has one:

| | ns | The JDK's |
|---|---|---|
| `Uuids.parse`, a `String`, a range of one, or a `StringBuilder` | 25 | `UUID.fromString`: 18 |
| `Uuids.tryParse` | 41 | |
| `Uuids.isValid` | 27 | |
| `versions(4, 7)` parser, `.parse` | 25 | |
| `Uuids.parse(text, UUID::new, throwing())` / its bound reader's `.read` | 25 / 26 | |
| `Uuids.parse(byte[], from, to)` / `isValid` / the bound reader's `.read` | 22 / 22 / 23 | |
| `Uuids.writeText` into a `byte[]` | 6.1 | `UUID.toString()`: 7.9 |
| `Uuids.writeText` into a `StringBuilder` | 25 | `append(uuid.toString())`: 9.6 |

The JDK writes a `UUID`'s text into a `String` of its own faster than a `StringBuilder` takes one character at a time,
so `append(uuid.toString())` is quicker where a `String` and the `UUID` it is written from are allocations the
caller can afford.

## What is not covered

- **No UUID is generated**, of any version: no time-based version (1, 6, 7), no random version (4), no name-based
  version (3, 5) and no custom version (8). There is no clock, no source of randomness and no hashing.
- **No other text form** is read or written: braces, `urn:uuid:`, the 32-digit form, upper-case output.
- **No other byte order.** Microsoft's GUIDs store their first three fields least significant octet first; the RFC
  leaves that outside its scope, and so does this library.
- **No field but the variant, the version and the time is read.** The clock sequence and node of versions 1 and 6,
  the random bits of versions 4 and 7, and the fields of version 2 and of the other variants are left in the bits.

## Building

```
scripts/fetch-suite.sh           # fetches the project's conformance suite, which the tests read
./gradlew build                  # compiles, generates the Javadoc and runs the tests
./gradlew parseAllocation        # what each parse allocates, in the interpreter; `test` runs it too
./gradlew publishToMavenLocal    # installs io.ltr8:ltr8-uuid:1.0.0-SNAPSHOT in ~/.m2
```

The build compiles for Java 21 on whichever JDK runs it, 21 or later, and the tests run on that JDK. To test on
another, run the build with `JAVA_HOME` set to it.

The tests include the project's conformance suite, which `scripts/fetch-suite.sh` copies into `.suite/` at the hub
commit the file `SUITE_PIN` names: from a clone of the hub beside this repository, `../ltr8-uuid`, when it holds that
commit, and otherwise from GitHub. Without it the tests fail, saying to run the script.

## Issues and contributions

Every port of the project answers the same questions, and the same version number means the same answers in each, but
for the [differences the hub lists](https://github.com/ltr8-io/ltr8-uuid/blob/main/docs/differences.md).

A problem with this library, or with the project, is reported at the hub's
[issues](https://github.com/ltr8-io/ltr8-uuid/issues), whichever port it concerns. Pull requests are not accepted
here: the ports must answer alike, so a change is made by the project across every port at once, from an issue at the
hub, which a pull request to one port cannot do. The hub's
[CONTRIBUTING.md](https://github.com/ltr8-io/ltr8-uuid/blob/main/CONTRIBUTING.md) gives the policy in full.

## Origin

ltr8-uuid is written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values include UUIDs. It knows
nothing of TSON and is useful without it.

## Licence

Copyright (c) 2026, [Litterat Pty Ltd](https://litterat.io).

Apache License 2.0; see [LICENSE](https://github.com/ltr8-io/ltr8-uuid-java/blob/main/LICENSE).
