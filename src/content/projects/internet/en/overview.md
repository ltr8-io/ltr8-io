---
title: Network Identifiers
searchTitle: URI, IP, IDNA and email address parsing
tagline: Addresses, host names, URIs and mailboxes, each read by its own RFC.
summary: >-
  ltr8-internet reads the text forms of network identifiers, each to its standard: URI and IRI
  references, IP addresses, CIDR networks, EUIs, host names with IDNA2008, hosts and ports,
  mailboxes and URI Templates. A text is read as its RFC writes it or refused with a reason and an
  index, and never rewritten into something it would accept.
description: >-
  ltr8-internet reads URI and IRI references, IPv4 and IPv6 addresses, CIDR networks, EUIs, host
  names (IDNA2008), mailboxes and URI Templates, each to its RFC, in Java, TypeScript, Python, Go
  and Rust.
---

## What a network identifier is

A network identifier is a short text, written by a person or a program, that names something on a
network: a resource, an address, a network, a host or a mailbox. Each has a standard that gives
the grammar the text is judged by.

- **A URI or IRI reference**, by [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986) and
  [RFC 3987](https://www.rfc-editor.org/rfc/rfc3987), which admits characters beyond US-ASCII.
- **An IPv4 address** as RFC 3986 writes one, and **an IPv6 address** by
  [RFC 4291](https://www.rfc-editor.org/rfc/rfc4291), written back in the form of
  [RFC 5952](https://www.rfc-editor.org/rfc/rfc5952).
- **A CIDR network**, an address and a prefix length, by
  [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632) and RFC 4291.
- **An EUI-48 or EUI-64 address**, by [RFC 9542](https://www.rfc-editor.org/rfc/rfc9542).
- **A host name**, by [RFC 1123](https://www.rfc-editor.org/rfc/rfc1123) and, where it holds
  characters beyond US-ASCII, by IDNA2008: [RFC 5890](https://www.rfc-editor.org/rfc/rfc5890),
  [RFC 5891](https://www.rfc-editor.org/rfc/rfc5891),
  [RFC 5892](https://www.rfc-editor.org/rfc/rfc5892),
  [RFC 5893](https://www.rfc-editor.org/rfc/rfc5893) and the Punycode of
  [RFC 3492](https://www.rfc-editor.org/rfc/rfc3492). IDNA2008 judges each such character by its
  Unicode properties.
- **A host**, a host name or an IP address, and **a host and port**, as RFC 3986 writes them in a
  URI's authority.
- **A mailbox**, by [RFC 5321](https://www.rfc-editor.org/rfc/rfc5321), with
  [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322)'s wider domain and
  [RFC 6531](https://www.rfc-editor.org/rfc/rfc6531)'s internationalized mailbox as options.
- **A URI Template**, by [RFC 6570](https://www.rfc-editor.org/rfc/rfc6570), which is read and
  expanded.

ltr8-internet reads each of these itself, and none is left to the host language's own reader.
Those readers take forms the standards refuse, such as `0177.0.0.1` for an IPv4 address, and some
map or rewrite the text they are given.

## What it includes

**Addresses**

- An IPv4 or IPv6 address read from its text, refused, or answered whether it is one.
- An IPv6 address written in RFC 5952's form: lower case, no leading zero in a group, the longest
  run of zero groups compressed.
- An address's octets, and an address from them.
- A parser that admits only addresses within some networks, or excluding some.

**Networks**

- An IPv4 or IPv6 network read from its text, its host bits kept.
- A network parser that holds a network to zero host bits, and to a least and a greatest prefix
  length and networks it must lie within or outside.
- A network made from a prefix and a length; its prefix, its length and its family's width.
- Whether a network holds an address or another network, whether two overlap, and its two halves.
- Whether any bit past the prefix is set, and the network written as text.

**EUIs**

- An EUI-48 or EUI-64 read as its octets, separated by `-` or `:` throughout.
- An EUI written in RFC 9542's form: two upper-case hexadecimal digits an octet, separated by `-`.

**Host names and hosts**

- A host name read from its labels: letters, digits and hyphens, A-labels (`xn--…`) and U-labels,
  checked by IDNA2008.
- A host name's text with each internationalized label as its U-label, and as its A-label.
- A parser that admits only names of no A-label or U-label.
- A host: a host name, an IPv4 address, or an IPv6 address bracketed or bare.

**Punycode and IDNA2008**

- Punycode read and written for one label.
- RFC 5892's derived property of a code point, and the first character a label may not hold.
- Whether RFC 5893's Bidi rule applies to a label, and what it refuses.

**References and mailboxes**

- A URI or IRI reference read by its grammar, and its components: scheme, user information, host
  and the kind of host, port, path, query and fragment, each the text as written.
- Whether a reference is relative.
- A parser that admits only some schemes, only absolute references, or none with a fragment, and
  that sets the least and greatest length of the text.
- A mailbox read, and its local part and domain.
- A mailbox parser that admits any `dot-atom` domain, as RFC 5322 does, or an internationalized
  mailbox, as RFC 6531 does.

**URI Templates**

- A URI Template read by RFC 6570's Level 4 grammar, its level, and its variables' names in the
  order of their first use.
- A parser that admits templates up to a level, and sets the length of the text.
- A template expanded with variables of strings, lists of strings and maps in their order, and, in
  the Java and the TypeScript, an expansion read as a reference by a reference parser.

**Hosts and ports**

- A host and an optional port read from `host:port`, and its host and port.
- A parser that admits only names of ASCII, requires a port, or bounds the port.
- A host and port written as canonical text, an IPv6 address in brackets.

## What every implementation does

Each implementation keeps the same contract, and the project's conformance suite holds each to the
same answers for the same texts.

- **The grammar is the standard's, and everything outside it is refused.** A text is read as its
  RFC writes it, or refused: it is never rewritten into something it would accept. The few places
  where the library chooses, as an EUI separated by `:` and a host that is a bare IPv6 address,
  are recorded and tested as choices. An IPv4 address has no leading zero, short form, octal or
  hexadecimal. No IPv6 address, host or reference holds a zone identifier. A reference is not
  resolved, normalised, case-folded or percent-decoded: each component is the substring the text
  holds.
- **A refusal says why and where.** A text not of its format is refused with a reason code, such
  as `LEADING_ZERO` or `EMPTY_LABEL`, and the index of the character refused. A reason that names
  no position, such as `NAME_TOO_LONG`, has no index. A value that a parser's options refuse is a
  separate refusal, naming the option. The reason and the index are the contract between the
  implementations; the message is each one's own.
- **A long text is refused before it is read.** A URI or IRI reference and a URI Template are held
  to 8,192 code points, and a mailbox of any `dot-atom` domain to 1,024, unless the caller raises
  the limit, to 65,536 and 8,192 at most. A text past its limit is refused for the option
  `MAX_LENGTH`, whatever else is wrong with it. These limits are the library's and no standard's.
  Punycode is held to 256 code points, read and written, and no option raises it.
- **Every other text is bounded by its standard or its form.** A host name has at most 63 octets
  a label and 253 in all, as A-labels, and a mailbox's local part at most 64. A port's leading
  zeros are not bounded.
- **A value is the host's type where the language has one.** An IP address is Java's
  `Inet4Address` or `Inet6Address`, Python's `IPv4Address` or `IPv6Address`, Go's `netip.Addr`, and
  Rust's `Ipv4Addr` or `Ipv6Addr`, from `core::net`. Where
  the language has no type for a value, or its type cannot hold the value exactly, as
  `java.net.URI` cannot hold an IRI reference, the implementation has a type of its own.
- **A host name beyond ASCII is judged by the host's version of Unicode.** The properties IDNA2008
  reads come from [ltr8-unicode-identifier](https://ltr8.io/unicode-identifier), and in Java,
  TypeScript, Python and Go from the runtime too. A property no runtime gives, as Bidi_Class in
  JavaScript, is read from a table. A name holding a character that the version does not assign is
  refused. The Java, the TypeScript and the Python judge by the runtime's version, and the Go by
  that of the Go that builds it. The Java and the TypeScript refuse to judge on a runtime older than
  the oldest version they support. The Rust judges by the version of ltr8-unicode-identifier's
  tables, whatever its runtime. Every case of the conformance suite answers alike in each version
  from Unicode 6.0 to 15.1.
- **It depends on two libraries of the family.** Every implementation depends on
  [ltr8-unicode-units](https://ltr8.io/unicode-units), which counts a text's code points and its
  UTF-8 for each length, and on ltr8-unicode-identifier, and on nothing outside the family of its
  own. In Go and Rust, ltr8-unicode-identifier brings a package for normalization:
  `golang.org/x/text` and `unicode-normalization`.
- **Nothing is mapped.** IDNA2008 maps nothing, and UTS #46 is not applied: a label must already
  be in its one valid form. An upper-case letter beyond ASCII, a trailing dot, percent-encoding and
  a last label beginning with a digit are refused. An ASCII letter is folded to lower case.
- **What is outside the library's scope is refused under every option.** A mailbox's quoted local
  part, address literal, comments and folding white space, and RFC 5322's obsolete forms. A host
  and port's empty host, IPvFuture literal and port above 65535. RFC 3987's bidirectional rules
  for an IRI are not checked.

## Where the implementations differ

The contract is the same; its spelling follows the language.

| | Java | TypeScript | Python | Go | Rust |
| --- | --- | --- | --- | --- | --- |
| Read an IPv6 address | `InternetAddress.parseIpv6(text)` | `parseIpv6Address(text)` | `parse_ipv6(text)` | `ParseIPv6(text)` | `parse_ipv6(text)` |
| An IP address | `Inet4Address`, `Inet6Address`, the JDK's | `Ipv4Address`, `Ipv6Address`: its canonical text | `IPv4Address`, `IPv6Address`, `ipaddress`'s | `netip.Addr`, of either family | `Ipv4Addr`, `Ipv6Addr`, `core::net`'s |
| A network | `CidrInet4Network`, `CidrInet6Network` | `Ipv4Network`, `Ipv6Network`: its text | `IPv4Interface`, `IPv6Interface`, `ipaddress`'s; `IPv4Network`, `IPv6Network` from a network parser | `netip.Prefix`, of either family | `Ipv4Network`, `Ipv6Network`: an address and a prefix length |
| An EUI | `byte[]` | `Uint8Array` | `bytes` | `[6]byte`, `[8]byte` | `[u8; 6]`, `[u8; 8]` |
| Read a host name | `HostName.parse(text)` | `parseHostName(text)` | `HostName.parse(text)` | `ParseHostName(text)` | `HostName::parse(text)` |
| Its A-labels | `name.ascii()` | `hostNameAscii(name)` | `name.ascii` | `name.ASCII()` | `name.ascii()` |
| Read a reference | `Iri.parse(text, grammar)` | `parseUri(text)`, `parseIri(text)` | `parse_uri(text)`, `parse_iri(text)` | `ParseURI(text)`, `ParseIRI(text)` | `Iri::parse_uri(text)`, `Iri::parse_iri(text)` |
| Read a mailbox | `Mailbox.parse(text)` | `parseMailbox(text)` | `Mailbox.parse(text)` | `ParseMailbox(text)` | `Mailbox::parse(text)` |
| Expand a URI Template | `template.expand(variables)` | `expandUriTemplate(template, variables)` | `template.expand(variables)`, a mapping or a function of a name | `template.Expand(lookup)`, a function of a name; `template.ExpandMap(variables)` | `template.expand(variables)`, a function of a name |
| Read a host and port | `HostPort.parse(text)` | `parseHostPort(text)` | `HostPort.parse(text)` | `ParseHostPort(text)` | `HostPort::parse(text)` |
| Read, answering nothing where refused | `tryParse…`, an `Optional` | `tryParse…`, `undefined` | `try_parse…`, `None` | none: every read answers an `error` | no `try_parse`: the `Result`'s own `.ok()` |
| A parser with options | `HostName.parser().allowIdn(false).build()` | `hostNameParser({ allowIdn: false })` | `HostNameParser(allow_idn=False)` | `NewHostNameParser(HostNameOptions{AllowIDN: new(false)})` | `HostNameParser::builder().allow_idn(false).build()` |
| A refusal of a text | `…SyntaxException`, an `IllegalArgumentException`: `reason()`, `index()` | `…SyntaxError`, a `SyntaxError`: `reason`, `index` | `…SyntaxError`, a `ValueError`: `reason`, `index` | `*…SyntaxError`, an `error`: `Reason`, `Index` | `…Error::Syntax { reason, index }`, an `Err` |
| A refusal by an option | `…ConstraintException`: `constraint()` | `…ConstraintError`, a `RangeError`: `constraint` | `…ConstraintError`, a `ValueError`: `constraint` | `*…ConstraintError`: `Constraint` | `…Error::Constraint { constraint }` |
| A refusal with no position | `index()` is -1 | no `index` | `index` is `None` | `Index` is -1 | `index` is `None` |
| An index counts | UTF-16 units, or octets where octets are read | UTF-16 units | code points | bytes | bytes |
| The Unicode version | the running JDK's | the engine's; `idnaUnicodeVersion()` answers it | the running Python's; `unicodedata.unidata_version` answers it | that of the Go that builds it; `unicode.Version` answers it | ltr8-unicode-identifier's tables; `idna_unicode_version()` answers it |

Some differences are deliberate, and a user may notice them. The hub
[lists every difference](https://github.com/ltr8-io/ltr8-internet/blob/main/docs/differences.md).

- **The Unicode version can change an answer.** The Java, the TypeScript and the Python judge by
  their runtime's version, the Go by that of the Go that builds it, and the Rust by
  ltr8-unicode-identifier's, 18.0, whatever its runtime. Two versions may part on a character
  assigned between them. They also part on four characters a version changed: U+1171E, which
  Unicode 16.0 made a spacing mark, and U+1B3A, U+1B3C and U+1B42, whose Bidi_Class 18.0 changed.
  Java 21 carries Unicode 15.0 and Java 25 16.0; Node 24.3 carries 16.0, and a later Node 24 17.0;
  Python 3.12 carries 15.0, 3.13 15.1, 3.14 16.0 and 3.15 17.0; Go 1.26 carries 15.0 and Go 1.27
  17.0. The Rust moves only when ltr8-unicode-identifier does.
- **A JavaScript engine's `normalize` may be older than its character properties.** The TypeScript
  then refuses a name holding one of the 116 characters, from 16.0 to 18.0, whose normalization
  the older `normalize` would get wrong. By Apple's published sources, Safari on macOS 26.0 to
  26.3 is such an engine.
- **The Java, the Go and the Rust read octets, and the TypeScript and the Python do not.** Every
  read in the TypeScript takes a `string`, and in the Python a `str`. The Java also reads a range of
  a larger text, or of a `byte[]` as UTF-8, in place, and lets a caller supply the functions that
  build the value and answer a refusal. A read in the Go takes a `string`, which holds any octets,
  so one read serves a text and its octets. A read in the Rust takes anything that gives its bytes,
  a `str` or octets that may be no UTF-8, and an octet that is no UTF-8 is refused where it stands.
  In the Go and the Rust an index counts bytes.
- **A value is the host's type in Java, Python, Go and Rust, and its canonical text in
  TypeScript.** In TypeScript each value is a string under a type of its own, so two are the same
  exactly when they are `===`. In Python an address is `ipaddress`'s, and a plain read of a network
  answers an `IPv4Interface` or an `IPv6Interface`, which keeps the host bits, where a network
  parser answers an `IPv4Network` or an `IPv6Network`. In Go an address is a `netip.Addr` and a
  network a `netip.Prefix`, each of either family. In Rust an address is `core::net`'s. In every
  language a host name, a reference, a mailbox and a template are types of the library's own. The
  implementations agree in their answers, not in their types.
- **A refusal in Rust is an `Err`, and holds no part of the text.** It is a `Syntax` variant, with
  a reason and a byte index, or a `Constraint` variant, with the option, so the two are told apart
  by the variant. Every reason has a stable `code()`, the name the conformance suite uses.
- **In the Go a zero value may be no value.** The zero `HostName`, `Host`, `HostPort` and `Mailbox`
  are empty, and `IsZero` says so; the zero `IRI` and `URITemplate` are the empty reference and the
  empty template.
- **Not every port can ask every case.** The TypeScript and the Python read no octets, so they skip
  the cases given as octets. A Rust `str` holds no lone surrogate, and none in the suite can reach a
  Go `string`, so the cases that hold one are skipped there. The Rust's network types cannot name a
  network of the other family in a parser's `within` or `excluding`, so those cases are skipped too;
  the Go's `netip.Prefix` holds either family, and the Go asks them.
- **Three questions are not asked alike.** No case of the suite asks them. The first character a
  label may not hold, and the Bidi rule it breaks, answer a rule, an index and a message in the Java
  and the TypeScript, and an index or a condition's number in the Python, the Go and the Rust.
  Whether a name holds an internationalized label is asked of the Java, the TypeScript and the Rust
  alone. A mailbox parser's judgement of a mailbox is the Python's and the Go's alone, and the two
  answer it differently.
- **Only the Java converts a reference to its host's URI type**, with `toJavaUri()` and
  `Iri.fromJavaUri`. JavaScript's `URL` resolves and normalises, so no conversion to it keeps a
  reference as written.
- **The Rust needs no standard library.** The crate is `#![no_std]`, needs `alloc` and uses no
  `unsafe`. Its dependencies are ltr8-unicode-units, which brings nothing, and
  ltr8-unicode-identifier, and what that brings: `unicode-normalization`, `tinyvec` and
  `tinyvec_macros`.

The Python, the Go and the Rust do not expand a URI Template and read the result as a reference in
one call, as the Java and the TypeScript do: a caller expands to a text and reads it with a parser
of its own. Whether they need it is worked out when a project uses it, in
[issue #73](https://github.com/ltr8-io/ltr8-internet/issues/73).

## Origin

ltr8-internet was written for [TSON](https://tson.io) (Typed Schema Object Notation), whose values
include URIs, addresses, host names and mailboxes. It is one of seven libraries prepared and
confirmed inside TSON's Java and TypeScript implementations, which moved into repositories of
their own in December 2026, because each knows nothing of TSON and is useful without it.
