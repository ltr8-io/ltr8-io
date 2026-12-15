---
title: Dates and Times
tagline: Dates, times and spans, read by the strict form and written one way.
summary: >-
  ltr8-datetime reads and writes the dates, times and date-times of RFC 3339, and the durations and
  periods cut from its Appendix A as XML Schema 1.1 Part 2 cuts them. It reads the strict form and
  nothing wider, refuses the rest with a reason and a place, and keeps an offset as it was written.
description: >-
  ltr8-datetime reads and writes RFC 3339 dates, times and date-times, and the durations and
  periods of XML Schema 1.1 Part 2, in Java, TypeScript, Python, Go and Rust: strict forms,
  refusals with a reason and an index, no dependencies.
---

## What dates and times are

[RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) defines the timestamps of internet protocols: a
date, `2026-01-31`; a time of day with its offset, `10:15:30Z`; and the two joined as a date-time,
`2026-01-31T10:15:30+05:30`. The offset is required. `Z` and `+00:00` say that UTC is the preferred
reference, and `-00:00` that the local offset is not known.

Its Appendix A also writes out ISO 8601's duration, `PT1H30M` or `P1Y6M`, which mixes two kinds of
length. [XML Schema 1.1 Part 2](https://www.w3.org/TR/xmlschema11-2/) cuts it in two, and the
library takes both halves: a **duration** (`dayTimeDuration`, section 3.4.27), an exact number of
seconds, and a **period** (`yearMonthDuration`, section 3.4.26), a number of months, because a month
has no fixed number of seconds. A duration may also be a number of weeks standing alone, `P3W`, as
RFC 3339's `dur-week` writes it.

ltr8-datetime reads each of the five from its text, writes it back, holds it to options, and orders
it. It is not the host's date and time library, and hands no text to the host's parser, which takes
forms the standards do not.

## What it includes

- **A calendar date**, `2026-01-31`: a year, a month and a day of the proleptic Gregorian calendar.
- **A time of day with its offset**, `10:15:30.25+05:30`: the hour, minute, second and nanosecond,
  the offset in minutes as it was written, and whether the offset was `-00:00`.
- **A date-time with its offset**: a date and a time, and the instant they name.
- **A duration**, `PT1H30M`: a signed count of nanoseconds, up to 2^63 - 1 either side of zero.
- **A period**, `P1Y6M`: a signed count of months, within 32 bits.
- **A read of each**: one that refuses with an error, in some ports one that answers nothing where
  it refuses, and one that answers whether a text is of the form; of a text, in every port but the
  Python of its octets, and in some ports of a range of a larger text.
- **Why and where a text is refused**: a reason and an index, raised or, in some ports, answered as
  data.
- **The text of a value**, one for each value, and a refusal for a value that the form cannot write,
  such as a year past 9999, where a port's values can hold one.
- **A value made from its fields**, and a refusal for fields that make none: a 30th of February, an
  hour of 24, an offset past `±23:59`.
- **A parser with options**: the bounds `min`, `exclusive_min`, `max` and `exclusive_max`; the most
  fraction digits of a second; a step that a duration or a period is a multiple of; and the least
  and greatest length of a span's text. It also answers which option a value breaks, if any.
- **The order** of two dates, of two times by their time of day at UTC, of two date-times by their
  instant, and of two durations and two periods; and the instant of a date-time.

## What every implementation does

Each implementation keeps the same contract, and the hub's conformance suite holds each to it.

- **The grammar is the standards' strict form, and nothing wider.** A date is `YYYY-MM-DD`. A time
  is `HH:MM:SS`, a fraction of one to nine digits if a `.` follows, and an offset, `Z`, `z` or
  `±HH:MM`, which is required. A date-time is the two joined by `T` or `t`, never a space. Digits
  are ASCII alone, and a span's letters are upper case. A duration is `-`?`P` and a week alone, or
  days and a time part of hours, minutes and seconds in that order, with a fraction on the seconds
  only; `P1M` is no duration, since a month is a period. A period is `-`?`P`, years and months.
- **Some texts the standards admit are refused, each with a reason of its own.** Second `60`, a leap
  second, is `LEAP_SECOND`. A fraction of ten digits or more is `FRACTION_LENGTH`, whatever its
  digits: it is not rounded. A duration past 2^63 - 1 nanoseconds is `MAGNITUDE`, and a period past
  32 bits of months is `MONTHS_RANGE`.
- **A refusal says why and where.** A date, a time or a date-time is refused for one of fourteen
  reasons, from `DIGIT` and `SEPARATOR` to `OFFSET_MINUTE`, and a span for one of ten. The index is
  of the character the fault was found at, and of two faults the one judged first is named. The
  reason and the index are the same in every port; the message is each port's own.
- **A span's text is bounded before it is read.** A duration or a period longer than 64 octets of
  UTF-8 is refused for `MAX_LENGTH` before any of it is read, unless the caller raises the limit, to
  512 at most. Every value has a text of 27 octets or fewer, so only leading zeros reach the limit,
  which is the library's and no standard's. A longer text takes a parser of one's own. A date, a
  time and a date-time have no limit of length: their form ends at 10, 24 and 35 octets, and a text
  that runs past it is refused.
- **A value has one text.** A fraction is written in the fewest digits that state it, `T` and `Z` in
  upper case, `Z` for a known offset of zero and `-00:00` for the unknown one. A duration is written
  in hours, which carry its days and weeks: `P3W` is `PT504H`, and zero is `PT0S`. XML Schema's
  canonical text carries days, and the library writes hours because a consumer that knows the
  calendar may read a day as a day on the wall clock. A period is written in years and months, and
  zero is `P0M`.
- **`-00:00` is RFC 3339's unknown offset.** `Z`, `z` and `+00:00` are read as one value, written
  `Z`, and `-00:00` as another. This follows RFC 3339 section 4.3, and not the reading of
  [RFC 9557](https://www.rfc-editor.org/rfc/rfc9557#section-2.2), in which `Z` says what `-00:00`
  says, that the local offset is not known. The instant is the same either way.
- **Equality and order are apart.** Two values are equal where their fields are, so `10:00:00Z` and
  `11:00:00+01:00` are two values, and one time of day at UTC. A time is ordered by its time of day
  at UTC, modulo a day, and a date-time by its instant, which takes more than 64 bits of
  nanoseconds.
- **Options are judged in a fixed order.** A span's length first, then the form, then the fraction
  digits, the bounds and the step, and the first option broken is the one named. Options that
  contradict each other, as a `min` above the `max`, are refused when the parser is made.
- **The host's type is the value where it holds it.** The Java port answers with `java.time`'s
  types, and the Go port with `time.Time` for a date-time and `time.Duration` for a duration. The
  TypeScript, Python and Rust ports define their own, as the Go does for a date, a time and a
  period, which hold the fields as written and do not change. Python's `datetime` begins at year 1
  and holds no digit past the microsecond, so a conversion to it is beside each value, and refuses
  one that would lose a digit or a year. Rust's standard library reads and writes none of the five.
- **There are no dependencies.** The Python and Go ports use their standard library alone, and the
  Rust port needs neither the standard library nor an allocator.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| Read a date | `Dates.parse(text)` | `parseDate(text)` | `Date.parse(text)` | `ParseDate(text)`, a value and an `error` | `Date::parse(text)`, a `Result` |
| Read, or nothing | `Dates.tryParse(text)`, an `Optional` | `tryParseDate(text)`, or `undefined` | `Date.try_parse(text)`, or `None` | the zero `Date` beside an `error` | `.ok()` of the `Result` |
| Whether a text is a date | `Dates.isValid(text)` | `isValidDate(text)` | `Date.is_valid(text)` | `ValidDate(text)` | `Date::is_valid(text)` |
| Write a date | `Dates.text(date)` | `dateText(date)` | `str(date)` | `date.Text()`, a string and an `error` | `Display`, `date.to_string()` |
| A parser with options | `Dates.parser()` … `build()` | `dateParser(options)` | `DateParser(…)`, by keyword | `NewDateParser(DateOptions{…})` | `DateParser::builder()` … `build()` |
| A date | `java.time.LocalDate` | `PlainDate` | `Date` | `Date` | `Date` |
| A time with its offset | `java.time.OffsetTime` | `OffsetTime` | `OffsetTime` | `OffsetTime` | `OffsetTime` |
| A date-time with its offset | `java.time.OffsetDateTime` | `OffsetDateTime` | `OffsetDateTime` | `time.Time` | `OffsetDateTime` |
| A duration | `java.time.Duration` | `Duration`, `{ nanoseconds }` as a `bigint` | `Duration`, `nanoseconds` as an `int` | `time.Duration` | `Duration` |
| A period | `java.time.Period`, with no days | `Period`, `{ months }` | `Period`, `months` | `Period`, `Months()` as an `int32` | `Period` |
| The order of two date-times | `toInstant().compareTo`, the JDK's | `compareDateTimes(a, b)` | `compare_date_times(a, b)` | `a.Compare(b)`, the host's | `a.cmp_instant(&b)` |
| A date, time or date-time refused | `DateTimeSyntaxException` | `DateTimeSyntaxError` | `DateTimeSyntaxError` | `*ParseError` | `DateTimeError::Syntax` |
| A duration or period refused | `SpanSyntaxException` | `SpanSyntaxError` | `SpanSyntaxError` | `*ParseError` | `SpanError::Syntax` |
| A value or length an option refuses | `DateConstraintException`, and one for each format | `DateConstraintError`, and one for each format | `DateTimeConstraintError`, `SpanConstraintError` | `*ConstraintError` | `DateTimeError::Constraint`, `SpanError::Constraint` |

The other formats are named alike: `Times`, `DateTimes`, `Durations` and `Periods` in Java,
`parseTime` to `parsePeriod` in TypeScript, `OffsetTime.parse` and `OffsetTimeParser` and their like
in Python, `ParseOffsetTime` to `ParsePeriod` in Go, which writes a date-time and a duration with
`DateTimeText` and `DurationText`, and `OffsetTime::parse` and its like in Rust.

A few differences are on purpose, and the hub lists each for the Java, the TypeScript and the Rust.
The Python and the Go state theirs in their own documents, and the hub does not list them yet.

- **An offset past `±18:00`, in Java.** The JDK's `OffsetTime` and `OffsetDateTime` hold an offset
  to `±18:00` alone, where RFC 3339 writes one to `±23:59`. The Java port reads `10:00:00+19:00` as
  the same instant at UTC, `15:00:00Z`. This is the one difference that changes an answer.
- **The mark of `-00:00`.** The TypeScript, Python and Rust values keep it and write it back, and so
  does the Go's `OffsetTime`. A Go date-time, a `time.Time`, keeps it as its location,
  `UnknownOffset()`, which the host's `UTC`, `Local` and `In`, and its JSON, lose. A Python value
  loses it in a conversion to the host's `datetime`. The JDK's types have no such mark, so the Java
  port reads `-00:00` as `Z`'s value, and writes it `Z`.
- **Equality, and the order of a time and a date-time.** In Java the JDK's `compareTo` is the JDK's
  own order and not the contract's, and there is no order of two times. In Rust a time and a
  date-time are not `Ord`, since their order is level for two that are not equal: `cmp_utc` and
  `cmp_instant` are the orders. In Python a time and a date-time have no `<`, and `compare_times`
  and `compare_date_times` are the orders. In Go `==` of two `time.Time` compares the pointer of the
  location as well as the instant, so two reads of one text with the offset `+05:45` are not `==`;
  `Equal` and `Compare` are the instant's.
- **A read that answers nothing.** Java, TypeScript and Python have one. Rust answers a `Result`,
  and Go a value and an `error`, the value the zero one beside an error. A Go parser whose options
  are refused is the zero parser, which holds no option.
- **What a refusal holds.** In Java and TypeScript a refusal by an option holds the value, and a
  message quotes the text or the value. In Python, Go and Rust a refusal holds nothing of the text,
  so it can be logged, and a parser's `violation` (`Violation` in Go) names the option a value
  breaks.
- **What a value holds.** Java's and TypeScript's values hold a year of any sign, a duration past
  2^63 - 1 nanoseconds and a period past 32 bits of months, and their writers refuse those. Python's
  and Rust's hold the years 0000 to 9999, a 64-bit duration and a 32-bit period, so every value has
  a text. A Go `Date` and `time.Time` hold a year of any sign, which `Text` and `DateTimeText`
  refuse outside 0000 to 9999; a `time.Duration` holds -2^63 nanoseconds, which `DurationText`
  refuses; and a `Period` is 32 bits of months.
- **What is read, and what an index counts.** Java and TypeScript read a text, and count its UTF-16
  units, and octets, and count octets. Python reads a `str` and no `bytes`, and counts code points.
  Go reads a `string`, which holds any octets, and Rust a text or bytes, and both count bytes. Every
  text read is ASCII, so the number is the same. Java's `from` and `to` and Python's `pos` and
  `endpos` read a part of a larger text, and the index counts from the start of the whole. Go and
  Rust read a slice, and count from its start. TypeScript has no read of a part.

No port is released yet. The hub's
[surface](https://github.com/ltr8-io/ltr8-datetime/blob/main/docs/surface.md) gives each question
and its name in each language.

## Origin

ltr8-datetime was prepared and confirmed inside the Java and TypeScript implementations of
[TSON](https://tson.io) (Typed Schema Object Notation), whose values include dates, times and spans,
and moved into repositories of its own in December 2026. The Rust port was written from the hub's
documents and its conformance suite. The Python port was written from the hub's documents, its
conformance suite and the text of the standards, and from no other port's code. The library knows
nothing of TSON and is useful without it.
