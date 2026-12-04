# External Diagnostic Tools Directory — documentation suitability review
Reviewed 4 December 2026. Class C only. Official source documentation review, not independent security certification or organisational authorisation. No embedded services, bundled executables, automatic requests or script execution. Links are static and open separately without referrer. Recheck sources before release and at subsequent maintenance reviews. External websites and software may process data under separate policies. No diagnostic inputs passed through links.

## Wireshark
Publisher: Wireshark Foundation / project
Category: Packet evidence
Platforms: Windows, macOS, Linux and supported Unix-like systems
Installation / privileges: Approved installation; live capture needs configured permissions; opening saved files does not itself require capture permission.
Purpose: Packet inspection and protocol analysis; saved capture review preferred.
Risks / effects: Captures may include third-party traffic, credentials, payloads and identifiers. Live capture collects traffic; do not install drivers or change permissions yourself.
Evidence: Use an authorised existing capture, inspect locally, minimise fields before sharing. Use TShark selected-field export for Toolbox import; generic packet-list CSV and raw PCAP are not supported.
Related utilities: packet-export-evidence-inspector
Official references:
- https://www.wireshark.org/download.html
- https://www.wireshark.org/docs/wsug_html_chunked/ChIntroPlatforms.html
- https://wiki.wireshark.org/CaptureSetup/CapturePrivileges


## TShark
Publisher: Wireshark project
Category: Packet evidence
Platforms: Windows, macOS, Linux and supported Unix-like systems
Installation / privileges: Approved Wireshark/TShark installation. Reading an existing authorised capture is preferred; live capture needs configured privileges.
Purpose: Extract selected packet fields from saved evidence.
Risks / effects: Raw capture parsing has security and confidentiality risks. Use updated approved software, restricted local files and no capture or name-resolution activity for this example.
Evidence: Use the reviewed read-only saved-file export example below; check output format and marker encodings before importing. Version compatibility is not independently established.
Related utilities: packet-export-evidence-inspector
Official references:
- https://www.wireshark.org/docs/man-pages/tshark.html
- https://www.wireshark.org/docs/dfref/t/tcp.html

Informational example (not executed):
```
tshark -n -r "authorised-capture.pcapng" -T fields -E header=y -E separator=, -E quote=d -E occurrence=f -e frame.number -e frame.time_relative -e tcp.stream -e tcp.analysis.retransmission -e tcp.analysis.fast_retransmission -e tcp.analysis.spurious_retransmission -e tcp.analysis.duplicate_ack -e tcp.analysis.zero_window -e tcp.analysis.ack_rtt > "selected-evidence.csv"
```
Read an existing capture only. Redirection creates or overwrites a local output file: choose a new approved filename and check that it does not exist first. This example has been reviewed against documentation, not executed with TShark here.


## Chrome Developer Tools
Publisher: Google
Category: Browser evidence
Platforms: Desktop Chrome on supported platforms
Installation / privileges: Built into browser; organisation may restrict access. No separate installation or elevation for ordinary use.
Purpose: Browser Network panel, timings and HAR export.
Risks / effects: Loading a page sends requests; may change server state. Even sanitised HAR may include sensitive URLs, bodies and identifiers.
Evidence: On an authorised site, record only the relevant navigation with comparable cache settings, export HAR (sanitised), inspect locally before import.
Related utilities: website-connectivity-workbench, har-timeline-workbench, http-cache-evidence-inspector
Official references:
- https://developer.chrome.com/docs/devtools/network/reference


## Edge Developer Tools
Publisher: Microsoft
Category: Browser evidence
Platforms: Desktop Microsoft Edge on supported platforms
Installation / privileges: Built into browser; organisation may restrict access. No separate installation or elevation for ordinary use.
Purpose: Browser Network tool and HAR export.
Risks / effects: Navigation sends requests; sanitised HAR is not fully anonymised. Do not replay requests or enable sensitive-data exports for Toolbox use.
Evidence: Record authorised navigation, export HAR (sanitized), inspect the file and remove unneeded sensitive material before import.
Related utilities: website-connectivity-workbench, har-timeline-workbench
Official references:
- https://learn.microsoft.com/en-us/microsoft-edge/devtools/network/reference


## Windows ping
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows 10/11 and supported Windows Server
Installation / privileges: Built-in command; ordinary authorised user context generally sufficient; network policy applies.
Purpose: ICMP echo reachability and timing.
Risks / effects: Sends ICMP requests; DNS may also be queried. Firewalls can block replies. Do not use continuous tests.
Evidence: Use a small bounded sample to one authorised target. Copy only relevant reply and summary lines; inspect identifiers before import.
Related utilities: ping-and-traceroute-analyser, network-latency-comparison
Official references:
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping

Informational example (not executed):
```
ping /n 4 /w 1000 example.test
```
Illustrative target only; substitute one authorised target outside the Toolbox.


## Windows tracert
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows 10/11 and supported Windows Server
Installation / privileges: Built-in command; ordinary authorised user context generally sufficient.
Purpose: Path observations using ICMP.
Risks / effects: Sends probes to the target and intermediate network devices; reverse DNS can disclose names. Nonresponses are not proof of a faulty hop.
Evidence: Use a bounded hop limit, no reverse name resolution where appropriate, one authorised target. Copy selected English output only.
Related utilities: ping-and-traceroute-analyser
Official references:
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert

Informational example (not executed):
```
tracert /d /h 15 /w 1000 example.test
```
Illustrative target; limited hops and per-reply wait. Not an overall deadline.


## Windows pathping
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows 10/11 and supported Windows Server
Installation / privileges: Built-in command; ordinary authorised user context generally sufficient.
Purpose: Route and repeated ICMP observations.
Risks / effects: Repeated probes can create appreciable traffic. Rate limiting and asymmetric paths can distort results. Do not treat intermediate loss as end-to-end loss.
Evidence: Use only where approved and justified, set bounded probe counts/hops; retain selected summaries. Pathping-specific parser not implemented; manual interpretation only.
Related utilities: Manual interpretation
Official references:
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pathping


## Windows nslookup
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows 10/11 and supported Windows Server
Installation / privileges: Built-in command on TCP/IP systems; ordinary authorised user context generally sufficient.
Purpose: Query approved DNS resolver for selected records.
Risks / effects: Queries disclose names to the resolver; never send internal names to public DNS. No zone transfers or bulk queries.
Evidence: Use approved resolver and a single requested record type; selected nslookup forms supported by original DNS Record Inspector. Advanced comparison requires supported dig-style format.
Related utilities: dns-record-inspector
Official references:
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup


## Windows ipconfig
Publisher: Microsoft
Category: Local evidence
Platforms: Windows 10/11 and supported Windows Server
Installation / privileges: Built-in command; ordinary authorised user context for display-only operation.
Purpose: Display current IP configuration.
Risks / effects: Output may include device, DNS, gateway and adapter identifiers. Other switches can change network state; not recommended here.
Evidence: Use display-only ipconfig or ipconfig /all; extract individual addresses and prefix/netmask only. Do not release, renew, register or flush.
Related utilities: ip-address-analyser, ip-address-and-subnet-calculator, ipv6-subnet-calculator
Official references:
- https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig

Informational example (not executed):
```
ipconfig /all
```
Display-only; output can be sensitive.


## PowerShell Test-NetConnection
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows with NetTCPIP module; availability varies by version
Installation / privileges: Use existing approved PowerShell environment; no elevation requested or policy bypass.
Purpose: Single target TCP port or ICMP connectivity evidence.
Risks / effects: Sends network traffic; can disclose destination and produce service logs. No port range scanning.
Evidence: Test one explicitly authorised host and expected port. Record selected results as observations; structured import not implemented.
Related utilities: website-connectivity-workbench
Official references:
- https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection


## PowerShell Resolve-DnsName
Publisher: Microsoft
Category: Active diagnostics
Platforms: Windows with DnsClient module; availability varies by version
Installation / privileges: Existing approved PowerShell environment; no elevation or policy bypass.
Purpose: Query selected DNS records.
Risks / effects: Resolver receives queried names; fallback behaviour and resolver choice matter. Never send internal names to an unauthorised resolver.
Evidence: Use approved DNS settings and a specific record type. Record returned evidence manually; native structured output import is pending.
Related utilities: dns-record-inspector
Official references:
- https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname?view=windowsserver2025-ps


## cURL
Publisher: curl project
Category: Active diagnostics
Platforms: Windows, macOS, Linux and other supported platforms
Installation / privileges: Use approved existing binary or official distribution via IT; no elevation for normal HTTP requests.
Purpose: Bounded HTTP response-header evidence.
Risks / effects: Requests disclose target and source IP and can cause server-side effects; config files may add credentials or other options. Do not disable TLS validation or bypass proxies.
Evidence: Use a single authorised HTTPS target, explicit timeout, no redirects or credentials. Review headers before pasting; HEAD may differ from GET.
Related utilities: http-header-analyser, http-cache-evidence-inspector
Official references:
- https://curl.se/docs/manpage.html
- https://curl.se/download.html

Informational example (not executed):
```
curl -q --head --connect-timeout 5 --max-time 15 --proto "=https" "https://example.test/"
```
Illustrative target. Use the actual curl executable, not a shell alias. -q first disables default curl config; respect approved proxy and TLS settings. No redirect-following option.


## ICANN Lookup
Publisher: ICANN
Category: External web service
Platforms: Supported web browser
Installation / privileges: No installation or elevation. Separate external website, subject to its terms and privacy rules.
Purpose: Review public domain registration evidence through RDAP.
Risks / effects: Opening the site discloses ordinary connection metadata; lookup sends the entered public name to external RDAP services. Never submit internal names or confidential data.
Evidence: Manually query an authorised public domain, review the result. If raw domain RDAP JSON is available, remove unneeded contact fields and import; otherwise review manually.
Related utilities: domain-registration-evidence-inspector
Official references:
- https://lookup.icann.org/en
- https://www.icann.org/en/contracted-parties/registry-operators/registration-data-access-protocol/information-for-rdap-users-31-08-2018-en


## Residual limitations
CI tested actual selected-field CSV and JSON generated by TShark 4.2.2 (Ubuntu package 4.2.2-1.1build3) on a fabricated saved capture. Both matched: seven TCP rows, one retransmission-marked row, two zero-window rows, zero unknown markers, matching ACK RTT. See run 47369995098. No installed-software runtime assessment on user devices or wider capture/version compatibility assessment completed. The source-documented flags do not prove actual marker encodings across installed versions. ICANN landing page was reachable but script-rendered; review relied on ICANN's RDAP user information and separately indexed service notices. No public DNS or registration lookups added to Toolbox. Re-evaluate before introducing any Class B provider. No publication.

Windows evidence compatibility: selected English nslookup single-type address list and Resolve-DnsName IPAddress/NameHost table with engineer-declared question; selected Test-NetConnection output flags, port and reported RTT. Documentation sources: https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/troubleshoot-dns-client-resolution-issues ; https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps . Fixture-tested, not tested against installed Windows binaries. Native output is not proof of a raw DNS response or successful application connection.

## Final reference recheck — 4 December 2026
All 18 fixed publisher URLs were opened for review. 17 returned readable publisher documentation/download pages; the ICANN Lookup endpoint was reachable but returned no extracted content (script-rendered). ICANN's separate RDAP information page remained readable. Test-NetConnection URL redirects to Microsoft's current documented version. This is a link/content recheck, not external software execution, a live lookup, or independent certification. No links require a change based on this check.
