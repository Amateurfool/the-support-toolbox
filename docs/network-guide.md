# Networking & Diagnostics — introduced in v1.2

This guide retains the approved capability boundaries of its originating release. Those capabilities are included in accepted v1.9.9-rc.1; see [current release status](v1.9.9-release-preparation.md). Historical references and wider compatibility limitations remain applicable.

All tools process input locally and never perform DNS requests, ping, traceroute, port scans, HTTP requests or ownership lookups. Use authorised data and targets. Example commands are informational; run them separately on an authorised system and paste relevant results. example.test is a placeholder, not a live diagnostic endpoint. Remove credentials, tokens, hostnames or identifiers as appropriate. Input and output are cleared on reset or leaving the tool; clipboard and downloaded files remain under user control.

| Utility | Input and behaviour |
|---|---|
| IP Address & Subnet Calculator | Strict dotted-decimal IPv4 plus CIDR prefix or contiguous dotted netmask. /31 uses point-to-point conventions; /32 is a host route. Calculated usable addresses are arithmetic, not a guarantee of address assignability. |
| URL & URI Analyser | Absolute URL parsed by the browser's URL API; normalises certain components, omits default ports and reports up to 1,000 decoded query parameters, retaining duplicates. Explicit userinfo values omitted, but paths, fragments and query values may contain secrets. Not all URI schemes are supported equally. |
| Port & Protocol Reference | Small built-in reference of common default ports and transports; no service detection. |
| IP Address Analyser | IPv4 and compressed/expanded IPv6 including IPv4-mapped addresses. Zone identifiers rejected. Classification is a limited selection of special-purpose ranges, not an exhaustive registry, geo-IP or proof of routing. |
| DNS Record Inspector | Common dig answer lines and selected nslookup-style records. Other output, including many PowerShell formats, may require manual interpretation. TTL means cache lifetime in seconds, not measured latency. |
| Log Analyser | Case-insensitive keyword search; heuristic severity and ISO-like timestamp prefix matching; one physical line per entry; at most 5,000 results shown with total count. Not a universal log parser. |
| Error Code Reference | Small offline selection of HTTP, Windows, Winsock and SQL Server codes. Search code and platform together to disambiguate. Actual cause depends on context. |
| Ping & Traceroute Analyser | English-language Windows/Linux-style pasted summaries and hops. Unrecognised statistics remain unknown. Less-than samples are marked, not treated as exact. Intermediate hop timeouts or high latency alone do not diagnose packet loss at the destination. |
| HTTP Header Analyser | First header block only; duplicate fields retained. Selected credential headers redacted in output, not in input. Framing, CORS, Content-Type and HSTS warnings are contextual, not a security audit. |
| System Information Analyser | Basic colon-separated fields and unrecognised lines; not a full parser for every diagnostic format, not hardware detection or vulnerability scanning. |

Text limit: 500,000 UTF-16 code units per processor. Shared text import allows up to 5 MiB, so some imported files exceed the processor limit. Large input may take time on the browser main thread. No network data is transmitted by these processing functions. No additional dependencies.

Reference material for interpreting results: IANA service name and port number registry; IANA IPv4/IPv6 special-purpose address registries; RFC 1918 and RFC 3021; relevant operating system and database vendor documentation. The built-in references are deliberately non-exhaustive.

## v1.2 extensions
| Utility | Input and limitations |
|---|---|
| Website Connectivity Workbench | Three local comparison roles, observations, selected English Test-NetConnection flags/port/RTT and HAR aggregates. 5 MiB/10,000 entries per capture; no live connectivity tests. |
| DNS Resolver Comparison | Two dig-style replies or selected English Windows address/name tables with engineer-supplied Question line. Native response status/AD unknown; ambiguous native inputs withhold comparison. No DNSSEC validation. |
| Email DNS Inspector | Selected MX/SPF/DKIM/DMARC evidence; no recursion or authentication. |
| DNS Delegation Inspector | Pasted parent and child NS/DS/DNSKEY evidence; no reachability tests. |
| Domain Registration Evidence Inspector | RDAP domain JSON, selected fields only; no live ownership/expiry verification. |
| IPv6 Subnet Calculator | Exact decimal counts and boundaries; not assignability advice. |
| MTU and MSS Calculator | Supplied IP-layer size and header overhead; not a path MTU test. |
| HTTP Cache Evidence Inspector | Selected response directives and presence flags; no complete freshness calculation. |
| TLS Certificate Evidence Inspector | Manually supplied DNS SANs and UTC timestamps; no trust or certificate-file validation. |
| Network Latency Comparison | Two ping summaries or explicit sample sets, censored values separate. |
| HAR Timeline Workbench | Three local captures; first 200 timed rows per capture, aggregate overlap across supported intervals; request overlap is not TCP concurrency. |
| Packet Export Evidence Inspector | Selected-field CSV/JSON, 1 million text characters and 10,000 rows; no pcap or live capture. Retransmission markers are not a packet-loss measurement. |
| External Diagnostic Tools Directory | 13 reviewed publisher references; external actions subject to authorisation, never executed by Toolbox. |
| Network Investigation Manager | Ten structured report shapes and manual classifications; 30 items; 200,000 text characters, reviewed local snapshot/export, no private context recovery. |

Limits differ by utility; consult contextual instructions. All diagnostic processing is Class A; directory guidance Class C. Class B is disabled; Class D excluded. See [Safe Diagnostic Operation Standard](safe-diagnostic-operation-standard.md) and [external tool review](external-diagnostic-tools-review.md).
