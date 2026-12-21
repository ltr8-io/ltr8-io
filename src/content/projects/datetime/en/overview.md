---
title: Dates and Times
searchTitle: RFC 3339 dates, times and durations
tagline: Dates, times and spans, read by the strict form and written one way.
summary: >-
  ltr8-datetime reads and writes the dates, times and date-times of RFC 3339, and the durations and
  periods cut from its Appendix A as XML Schema 1.1 Part 2 cuts them. It reads the strict form and
  nothing wider, refuses the rest with a reason and a place, and keeps a value's offset rather than
  converting it to UTC.
description: >-
  ltr8-datetime reads and writes RFC 3339 dates, times and date-times, and the durations and
  periods of XML Schema 1.1 Part 2, in Java, TypeScript, Python, Go and Rust: strict forms,
  refusals with a reason and an index, and one dependency, ltr8-unicode-units.
---

## What dates and times are

[RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) defines the timestamps of internet protocols: a
date, `2026-01-31`; a time of day with its offset, `10:15:30Z`; and the two joined as a date-time,
`2026-01-31T10:15:30+05:30`. The offset is required. As RFC 3339 was first written, `Z` and `+00:00`
say that UTC is the preferred reference, and `-00:00` that the local offset is not known.
[RFC 9557](https://www.rfc-editor.org/rfc/rfc9557#section-2.2) revises it, so that `Z` says what
`-00:00` says. The instant is the same either way.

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
  the offset in minutes, and whether it is the unknown offset.
- **A date-time with its offset**: a date and a time, and the instant they name.
- **A duration**, `PT1H30M`: a signed count of nanoseconds, up to 2^63 - 1 either side of zero.
- **A period**, `P1Y6M`: a signed count of months, within 32 bits.
- **A read of each**: one that refuses with an error, in some ports one that answers nothing where
  it refuses, and one that answers whether a text is of the form; of a text, in every port but the
  Python of its octets, and in some ports of a range of a larger text.
- **Why and where a text is refused**: a reason and an index, raised or, in some ports, answered as
  data; and for a text past a limit that no option moves, the limit, its figure and the index.
- **The text of a value**, one for each value under each reading of `Z`, and a refusal for a value
  that the form cannot write, such as a year past 9999, where a port's values can hold one.
- **A value made from its fields**, and a refusal for fields that make none: a 30th of February, an
  hour of 24, an offset past `±23:59`.
- **A parser with options**: the bounds `min`, `exclusive_min`, `max` and `exclusive_max`; the most
  fraction digits of a second; a step that a duration or a period is a multiple of; the least and
  greatest length of a span's text; and the reading of `Z` of a time and a date-time. It also
  answers which option a value breaks, if any.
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
- **Some texts the standards admit are refused.** Second `60`, a leap second, is refused for the
  reason `LEAP_SECOND`. Three more are limits, which no option moves: a fraction of ten digits or
  more is `FRACTION_LENGTH`, whatever its digits, since it is not rounded; a duration past 2^63 - 1
  nanoseconds is `MAGNITUDE`; and a period past 32 bits of months is `MONTHS_RANGE`. A caller meets
  a limit by storing the value another way, or by reading it with another reader.
- **A refusal says why and where.** A date, a time or a date-time is refused for one of thirteen
  reasons, from `DIGIT` and `SEPARATOR` to `OFFSET_MINUTE`, and a span for one of seven. The index
  is of the character the fault was found at, and of two faults the one judged first is named. The
  reason, the limit and the index are the same in every port; the message is each port's own. A
  refusal holds nothing of the text, in a field or in its message, so it can be logged: a refusal by
  an option holds no value, and a parser's `violation` (`Violation` in Go) names the option that a
  value breaks.
- **A span's text is bounded before it is read.** A duration or a period longer than 64 code points
  is refused for `MAX_LENGTH` before any of it is read, unless the caller raises the limit, to 512
  at most. Every value has a text of 27 characters or fewer, so only leading zeros reach the limit,
  which is the library's and no standard's. A longer text takes a parser of one's own. A date, a
  time and a date-time have no limit of length: their form ends at 10, 24 and 35 characters, and a
  text that runs past it is refused.
- **A value has one text under each reading of `Z`.** A fraction is written in the fewest digits
  that state it, and `T` and `Z` in upper case. A duration is written in hours, which carry its days
  and weeks: `P3W` is `PT504H`, and zero is `PT0S`. XML Schema's canonical text carries days, and
  the library writes hours because a consumer that knows the calendar may read a day as a day on
  the wall clock. A period is written in years and months, and zero is `P0M`.
- **The reading of `Z` is an option, and RFC 9557's is the default.** Under it, `Z`, `z` and
  `-00:00` are read as the unknown offset, written `Z`, and `+00:00` as a known offset of zero,
  written `+00:00`. Under `rfc3339`, the reading of RFC 3339 section 4.3 as first written, `Z`, `z`
  and `+00:00` are a known zero, written `Z`, and `-00:00` is the unknown offset, written `-00:00`.
  No setting refuses a text, and the instant, every order and every bound are the same under both.
  The value does not keep the setting, so a caller who reads under one passes it to the writer.
- **Equality and order are apart.** Two values are equal where their fields are, so `10:00:00Z` and
  `11:00:00+01:00` are two values, and one time of day at UTC; so are `Z` and `+00:00` under the
  default reading. A time is ordered by its time of day at UTC, modulo a day, and a date-time by its
  instant, which takes more than 64 bits of nanoseconds.
- **Options are judged in a fixed order.** A span's length first, then the form, then the fraction
  digits, the bounds and the step, and the first option broken is the one named. Options that
  contradict each other, as a `min` above the `max`, are refused when the parser is made.
- **The host's type is the value where it holds it.** The Java port answers with `java.time`'s
  types, and the Go port with `time.Time` for a date-time and `time.Duration` for a duration. The
  TypeScript, Python and Rust ports define their own, as the Go does for a date, a time and a
  period, which hold the fields as written and do not change. Python's `datetime` begins at year 1
  and holds no digit past the microsecond, so a conversion to it is beside each value, and refuses
  one that would lose a digit or a year. Rust's standard library reads and writes none of the five.
- **There is one dependency, of the same family.** Each port depends on ltr8-unicode-units, which
  counts a length in code points, and on nothing else outside its standard library. The Rust port
  needs no standard library, but needs `alloc` through that dependency, so a `no_std` program needs
  a global allocator; the crate itself allocates nothing.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| Read a date | `Dates.parse(text)` | `parseDate(text)` | `Date.parse(text)` | `ParseDate(text)`, a value and an `error` | `Date::parse(text)`, a `Result` |
| Read, or nothing | `Dates.tryParse(text)`, an `Optional` | `tryParseDate(text)`, or `undefined` | `Date.try_parse(text)`, or `None` | the zero `Date` beside an `error` | `.ok()` of the `Result` |
| Whether a text is a date | `Dates.isValid(text)` | `isValidDate(text)` | `Date.is_valid(text)` | `ValidDate(text)` | `Date::is_valid(text)` |
| Write a date | `Dates.text(date)` | `dateText(date)` | `str(date)` | `date.Text()`, a string and an `error` | `Display`, `date.to_string()` |
| A parser with options | `Dates.parser()` … `build()` | `dateParser(options)` | `DateParser(…)`, by keyword | `NewDateParser(DateOptions{…})` | `DateParser::builder()` … `build()` |
| RFC 3339's reading of `Z` | `zReading(ZReading.RFC_3339)` | `{ zReading: 'rfc3339' }` | `z_reading="rfc3339"` | `ZReading: ZReadingRFC3339` | `z_reading(ZReading::Rfc3339)` |
| A date | `java.time.LocalDate` | `PlainDate` | `Date` | `Date` | `Date` |
| A time with its offset | `java.time.OffsetTime` | `OffsetTime` | `OffsetTime` | `OffsetTime` | `OffsetTime` |
| A date-time with its offset | `java.time.OffsetDateTime` | `OffsetDateTime` | `OffsetDateTime` | `time.Time` | `OffsetDateTime` |
| A duration | `java.time.Duration` | `Duration`, `{ nanoseconds }` as a `bigint` | `Duration`, `nanoseconds` as an `int` | `time.Duration` | `Duration` |
| A period | `java.time.Period`, with no days | `Period`, `{ months }` | `Period`, `months` | `Period`, `Months()` as an `int32` | `Period` |
| The order of two date-times | `toInstant().compareTo`, the JDK's | `compareDateTimes(a, b)` | `compare_date_times(a, b)` | `a.Compare(b)`, the host's | `a.cmp_instant(&b)` |
| A date, time or date-time refused | `DateTimeSyntaxException` | `DateTimeSyntaxError` | `DateTimeSyntaxError` | `*SyntaxError` | `DateTimeParserError::Syntax` |
| A duration or period refused | `SpanSyntaxException` | `SpanSyntaxError` | `SpanSyntaxError` | `*SyntaxError` | `SpanParserError::Syntax` |
| A value or length an option refuses | `DateConstraintException`, and one for each format | `DateConstraintError`, and one for each format | `DateTimeConstraintError`, `SpanConstraintError` | `*ConstraintError` | `DateTimeParserError::Constraint`, `SpanParserError::Constraint` |
| A text past a limit | `DateTimeLimitException`, `SpanLimitException` | `DateTimeLimitError`, `SpanLimitError` | `DateTimeLimitError`, `SpanLimitError` | `*LimitError` | `DateTimeParserError::Limit`, `SpanParserError::Limit` |

The other formats are named alike: `Times`, `DateTimes`, `Durations` and `Periods` in Java,
`parseTime` to `parsePeriod` in TypeScript, `OffsetTime.parse` and `OffsetTimeParser` and their like
in Python, `ParseOffsetTime` to `ParsePeriod` in Go, which writes a date-time and a duration with
`DateTimeText` and `DurationText`, and `OffsetTime::parse` and its like in Rust.

A few differences are on purpose, and the hub
[lists each](https://github.com/ltr8-io/ltr8-datetime/blob/main/docs/differences.md), for every
port.

- **An offset past `±18:00`, in Java.** The JDK's `OffsetTime` and `OffsetDateTime` hold an offset
  to `±18:00` alone, where RFC 3339 writes one to `±23:59`. The Java port reads `10:00:00+19:00` as
  the same instant at UTC, `15:00:00Z`. This is the one difference that changes an answer.
- **The mark of the unknown offset.** The TypeScript, Python and Rust values keep it and write by
  it, and so does the Go's `OffsetTime`. A Go date-time, a `time.Time`, keeps it as its location,
  `UnknownOffset()`: under the default a `Z` is read as that and not as `time.UTC`. The host's
  `UTC`, `Local` and `In`, and its JSON, lose it, and the value is then a known zero, written
  `+00:00`. A Python value loses it in a conversion to the host's `datetime`, and a conversion from
  one whose offset is zero takes the caller's `zero_offset`, with no default. The JDK's types have
  no such mark, so the Java port reads `Z`, `z`, `+00:00` and `-00:00` as one value, and its
  `Times.text` and `DateTimes.text` take the caller's `ZeroOffset`, with no default.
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
- **Entry points in some ports alone.** Java and TypeScript also answer why and where a text is
  refused as data, without raising. Java alone reads the fields without making a value of them, and
  writes a text into a caller's array. Go alone makes a value text to an encoder and reads it from
  a decoder, by `MarshalText` and `UnmarshalText`. TypeScript alone answers, as data, every reason
  that options make no parser.
- **What a value holds.** Java's and TypeScript's values hold a year of any sign, a duration past
  2^63 - 1 nanoseconds and a period past 32 bits of months, and their writers refuse those. Python's
  and Rust's hold the years 0000 to 9999, a 64-bit duration and a 32-bit period, so every value has
  a text. A Go `Date` and `time.Time` hold a year of any sign, which `Text` and `DateTimeText`
  refuse outside 0000 to 9999; a `time.Duration` holds -2^63 nanoseconds, which `DurationText`
  refuses; and a `Period` is 32 bits of months. Java's writer also refuses an offset with seconds,
  for `OFFSET_SECONDS`, and a period with days, for `DAYS`, and Go's `DateTimeText` an offset with
  seconds or one of 24 hours or more.
- **What is read, and what an index counts.** Java and TypeScript read a text, and count its UTF-16
  units, and octets, and count octets. Python reads a `str` and no `bytes`, and counts code points.
  Go reads a `string`, which holds any octets, and Rust a text or bytes, and both count bytes. Every
  text read is ASCII, so the number is the same. Java's `from` and `to` and Python's `pos` and
  `endpos` read a part of a larger text, and the index counts from the start of the whole. Go and
  Rust read a slice, and count from its start. TypeScript has no read of a part.

The hub's [surface](https://github.com/ltr8-io/ltr8-datetime/blob/main/docs/surface.md) gives each
question and its name in each language.

## Origin

ltr8-datetime was prepared and confirmed inside the Java and TypeScript implementations of
[TSON](https://tson.io) (Typed Schema Object Notation), whose values include dates, times and spans,
and moved into repositories of its own in December 2026. The Rust port was written from the hub's
documents and its conformance suite. The Python port was written from the hub's documents, its
conformance suite and the text of the standards, and from no other port's code. The library knows
nothing of TSON and is useful without it.
