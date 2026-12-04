"use strict";
(function(root){
const records=[
  {
    "id": "wireshark",
    "name": "Wireshark",
    "publisher": "Wireshark Foundation / project",
    "category": "Packet evidence",
    "platform": "Windows, macOS, Linux and supported Unix-like systems",
    "requirements": "Approved installation; live capture needs configured permissions; opening saved files does not itself require capture permission.",
    "purpose": "Packet inspection and protocol analysis; saved capture review preferred.",
    "risks": "Captures may include third-party traffic, credentials, payloads and identifiers. Live capture collects traffic; do not install drivers or change permissions yourself.",
    "guidance": "Use an authorised existing capture, inspect locally, minimise fields before sharing. Use TShark selected-field export for Toolbox import; generic packet-list CSV and raw PCAP are not supported.",
    "utilities": [
      "packet-export-evidence-inspector"
    ],
    "sources": [
      "https://www.wireshark.org/download.html",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChIntroPlatforms.html",
      "https://wiki.wireshark.org/CaptureSetup/CapturePrivileges"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "tshark",
    "name": "TShark",
    "publisher": "Wireshark project",
    "category": "Packet evidence",
    "platform": "Windows, macOS, Linux and supported Unix-like systems",
    "requirements": "Approved Wireshark/TShark installation. Reading an existing authorised capture is preferred; live capture needs configured privileges.",
    "purpose": "Extract selected packet fields from saved evidence.",
    "risks": "Raw capture parsing has security and confidentiality risks. Use updated approved software, restricted local files and no capture or name-resolution activity for this example.",
    "guidance": "Use the reviewed read-only saved-file export example below; check output format and marker encodings before importing. CI compatibility passed for actual CSV and JSON exports from TShark 4.2.2 using a fabricated saved capture. Other versions/configurations remain unverified.",
    "utilities": [
      "packet-export-evidence-inspector"
    ],
    "sources": [
      "https://www.wireshark.org/docs/man-pages/tshark.html",
      "https://www.wireshark.org/docs/dfref/t/tcp.html"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "chrome",
    "name": "Chrome Developer Tools",
    "publisher": "Google",
    "category": "Browser evidence",
    "platform": "Desktop Chrome on supported platforms",
    "requirements": "Built into browser; organisation may restrict access. No separate installation or elevation for ordinary use.",
    "purpose": "Browser Network panel, timings and HAR export.",
    "risks": "Loading a page sends requests; may change server state. Even sanitised HAR may include sensitive URLs, bodies and identifiers.",
    "guidance": "On an authorised site, record only the relevant navigation with comparable cache settings, export HAR (sanitised), inspect locally before import.",
    "utilities": [
      "website-connectivity-workbench",
      "har-timeline-workbench",
      "http-cache-evidence-inspector"
    ],
    "sources": [
      "https://developer.chrome.com/docs/devtools/network/reference"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "edge",
    "name": "Edge Developer Tools",
    "publisher": "Microsoft",
    "category": "Browser evidence",
    "platform": "Desktop Microsoft Edge on supported platforms",
    "requirements": "Built into browser; organisation may restrict access. No separate installation or elevation for ordinary use.",
    "purpose": "Browser Network tool and HAR export.",
    "risks": "Navigation sends requests; sanitised HAR is not fully anonymised. Do not replay requests or enable sensitive-data exports for Toolbox use.",
    "guidance": "Record authorised navigation, export HAR (sanitized), inspect the file and remove unneeded sensitive material before import.",
    "utilities": [
      "website-connectivity-workbench",
      "har-timeline-workbench"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/microsoft-edge/devtools/network/reference"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "ping",
    "name": "Windows ping",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows 10/11 and supported Windows Server",
    "requirements": "Built-in command; ordinary authorised user context generally sufficient; network policy applies.",
    "purpose": "ICMP echo reachability and timing.",
    "risks": "Sends ICMP requests; DNS may also be queried. Firewalls can block replies. Do not use continuous tests.",
    "guidance": "Use a small bounded sample to one authorised target. Copy only relevant reply and summary lines; inspect identifiers before import.",
    "utilities": [
      "ping-and-traceroute-analyser",
      "network-latency-comparison"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "tracert",
    "name": "Windows tracert",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows 10/11 and supported Windows Server",
    "requirements": "Built-in command; ordinary authorised user context generally sufficient.",
    "purpose": "Path observations using ICMP.",
    "risks": "Sends probes to the target and intermediate network devices; reverse DNS can disclose names. Nonresponses are not proof of a faulty hop.",
    "guidance": "Use a bounded hop limit, no reverse name resolution where appropriate, one authorised target. Copy selected English output only.",
    "utilities": [
      "ping-and-traceroute-analyser"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "pathping",
    "name": "Windows pathping",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows 10/11 and supported Windows Server",
    "requirements": "Built-in command; ordinary authorised user context generally sufficient.",
    "purpose": "Route and repeated ICMP observations.",
    "risks": "Repeated probes can create appreciable traffic. Rate limiting and asymmetric paths can distort results. Do not treat intermediate loss as end-to-end loss.",
    "guidance": "Use only where approved and justified, set bounded probe counts/hops; retain selected summaries. Pathping-specific parser not implemented; manual interpretation only.",
    "utilities": [],
    "sources": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pathping"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "nslookup",
    "name": "Windows nslookup",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows 10/11 and supported Windows Server",
    "requirements": "Built-in command on TCP/IP systems; ordinary authorised user context generally sufficient.",
    "purpose": "Query approved DNS resolver for selected records.",
    "risks": "Queries disclose names to the resolver; never send internal names to public DNS. No zone transfers or bulk queries.",
    "guidance": "Use approved resolver and a single requested record type; selected nslookup forms supported by original DNS Record Inspector. Advanced comparison requires supported dig-style format.",
    "utilities": [
      "dns-record-inspector"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "ipconfig",
    "name": "Windows ipconfig",
    "publisher": "Microsoft",
    "category": "Local evidence",
    "platform": "Windows 10/11 and supported Windows Server",
    "requirements": "Built-in command; ordinary authorised user context for display-only operation.",
    "purpose": "Display current IP configuration.",
    "risks": "Output may include device, DNS, gateway and adapter identifiers. Other switches can change network state; not recommended here.",
    "guidance": "Use display-only ipconfig or ipconfig /all; extract individual addresses and prefix/netmask only. Do not release, renew, register or flush.",
    "utilities": [
      "ip-address-analyser",
      "ip-address-and-subnet-calculator",
      "ipv6-subnet-calculator"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "test-netconnection",
    "name": "PowerShell Test-NetConnection",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows with NetTCPIP module; availability varies by version",
    "requirements": "Use existing approved PowerShell environment; no elevation requested or policy bypass.",
    "purpose": "Single target TCP port or ICMP connectivity evidence.",
    "risks": "Sends network traffic; can disclose destination and produce service logs. No port range scanning.",
    "guidance": "Test one explicitly authorised host and expected port. Paste one English result into the matching connectivity role; selected success flags, port and ping RTT only.",
    "utilities": [
      "website-connectivity-workbench"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "resolve-dnsname",
    "name": "PowerShell Resolve-DnsName",
    "publisher": "Microsoft",
    "category": "Active diagnostics",
    "platform": "Windows with DnsClient module; availability varies by version",
    "requirements": "Existing approved PowerShell environment; no elevation or policy bypass.",
    "purpose": "Query selected DNS records.",
    "risks": "Resolver receives queried names; fallback behaviour and resolver choice matter. Never send internal names to an unauthorised resolver.",
    "guidance": "Use approved DNS settings and a specific record type. DNS Resolver Comparison accepts a selected English IPAddress or NameHost table with an engineer-supplied Question line. Other output formats require manual review.",
    "utilities": [
      "dns-record-inspector"
    ],
    "sources": [
      "https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname?view=windowsserver2025-ps"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "curl",
    "name": "cURL",
    "publisher": "curl project",
    "category": "Active diagnostics",
    "platform": "Windows, macOS, Linux and other supported platforms",
    "requirements": "Use approved existing binary or official distribution via IT; no elevation for normal HTTP requests.",
    "purpose": "Bounded HTTP response-header evidence.",
    "risks": "Requests disclose target and source IP and can cause server-side effects; config files may add credentials or other options. Do not disable TLS validation or bypass proxies.",
    "guidance": "Use a single authorised HTTPS target, explicit timeout, no redirects or credentials. Review headers before pasting; HEAD may differ from GET.",
    "utilities": [
      "http-header-analyser",
      "http-cache-evidence-inspector"
    ],
    "sources": [
      "https://curl.se/docs/manpage.html",
      "https://curl.se/download.html"
    ],
    "reviewed": "2026-12-04"
  },
  {
    "id": "icann",
    "name": "ICANN Lookup",
    "publisher": "ICANN",
    "category": "External web service",
    "platform": "Supported web browser",
    "requirements": "No installation or elevation. Separate external website, subject to its terms and privacy rules.",
    "purpose": "Review public domain registration evidence through RDAP.",
    "risks": "Opening the site discloses ordinary connection metadata; lookup sends the entered public name to external RDAP services. Never submit internal names or confidential data.",
    "guidance": "Manually query an authorised public domain, review the result. If raw domain RDAP JSON is available, remove unneeded contact fields and import; otherwise review manually.",
    "utilities": [
      "domain-registration-evidence-inspector"
    ],
    "sources": [
      "https://lookup.icann.org/en",
      "https://www.icann.org/en/contracted-parties/registry-operators/registration-data-access-protocol/information-for-rdap-users-31-08-2018-en"
    ],
    "reviewed": "2026-12-04"
  }
];
const examples={
  "tshark": {
    "command": "tshark -n -r \"authorised-capture.pcapng\" -T fields -E header=y -E separator=, -E quote=d -E occurrence=f -e frame.number -e frame.time_relative -e tcp.stream -e tcp.analysis.retransmission -e tcp.analysis.fast_retransmission -e tcp.analysis.spurious_retransmission -e tcp.analysis.duplicate_ack -e tcp.analysis.zero_window -e tcp.analysis.ack_rtt > \"selected-evidence.csv\"",
    "note": "Read an existing capture only. Redirection creates or overwrites a local output file: choose a new approved filename and check that it does not exist first. This example has been reviewed against documentation, not executed with TShark here."
  },
  "ping": {
    "command": "ping /n 4 /w 1000 example.test",
    "note": "Illustrative target only; substitute one authorised target outside the Toolbox."
  },
  "tracert": {
    "command": "tracert /d /h 15 /w 1000 example.test",
    "note": "Illustrative target; limited hops and per-reply wait. Not an overall deadline."
  },
  "ipconfig": {
    "command": "ipconfig /all",
    "note": "Display-only; output can be sensitive."
  },
  "curl": {
    "command": "curl -q --head --connect-timeout 5 --max-time 15 --proto \"=https\" \"https://example.test/\"",
    "note": "Illustrative target. Use the actual curl executable, not a shell alias. -q first disables default curl config; respect approved proxy and TLS settings. No redirect-following option."
  }
};
const categories=["All reference entries",...new Set(records.map(r=>r.category))];
const api=Object.freeze({records:Object.freeze(records.map(r=>Object.freeze({...r,utilities:Object.freeze(r.utilities),sources:Object.freeze(r.sources)}))),examples:Object.freeze(Object.fromEntries(Object.entries(examples).map(([k,v])=>[k,Object.freeze(v)]))),categories:Object.freeze(categories)});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxExternalDiagnostics=api;
})(typeof window!=="undefined"?window:globalThis);

if(typeof window!=="undefined")window.toolboxExternalDiagnosticsUI={mount(root){
 root.replaceChildren();
 const directory=window.toolboxExternalDiagnostics;let alive=true,revision=0;
 const make=(tag,txt,parent=root)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
 const button=(label,parent,fn)=>{const b=make("button",label,parent);b.type="button";b.addEventListener("click",fn);return b};
 make("p","Class C — external diagnostic guidance. Publisher documentation reviewed; not employer approval, certification or an independent security assessment.");
 make("p","Use only approved software and authorised targets. Nothing is installed, executed, queried or downloaded by this directory. External links open separate websites; the provider may receive ordinary connection metadata. No Toolbox input is sent.");
 const label=make("label","Filter by evidence or activity"),filter=make("select",undefined,label);filter.id="external-diagnostic-category";for(const c of directory.categories){const o=make("option",c,filter);o.value=c}
 const count=make("p","");count.setAttribute("role","status");const list=make("div");list.id="external-diagnostic-entries";
 const controls=make("div");controls.className="actions";const status=make("p","");status.setAttribute("role","status");
 const selected=()=>directory.records.filter(r=>filter.value===directory.categories[0]||r.category===filter.value);
 function report(){return selected().map(r=>[r.name+" — "+r.publisher,"Class C / "+r.category,"Reviewed: "+r.reviewed,r.platform,r.requirements,r.purpose,r.risks,r.guidance,"Official documentation: "+r.sources.join(" | "), "Not employer approval or independent certification."].join("\n")).join("\n\n")}
 function render(){if(!alive)return;revision++;status.textContent="";list.replaceChildren();const entries=selected();count.textContent=entries.length+" reference entries";
  for(const r of entries){const section=make("details",undefined,list);section.className="external-diagnostic-entry";make("summary",r.name+" — "+r.category,section);
   for(const [k,v] of [["Publisher",r.publisher],["Platforms",r.platform],["Installation / privileges",r.requirements],["Purpose",r.purpose],["Risks and effects",r.risks],["Safe evidence guidance",r.guidance],["Documentation review",r.reviewed]]){const p=make("p",undefined,section);make("strong",k+": ",p);make("span",v,p)}
   const x=directory.examples[r.id];if(x){make("h4","Informational example — not executed",section);make("p",x.note,section);make("pre",x.command,section)}
   const names=r.utilities.map(id=>window.toolboxRegistry.find(t=>t.id===id)?.name).filter(Boolean);make("p","Related Toolbox utilities: "+(names.join("; ")||"Manual interpretation only."),section);
   for(const url of r.sources){const p=make("p",undefined,section),a=make("a","Official reference (external): "+url,p);a.setAttribute("href",url);a.setAttribute("target","_blank");a.setAttribute("rel","noopener noreferrer");a.setAttribute("referrerpolicy","no-referrer")}
  }
 }
 filter.addEventListener("change",render);
 button("Copy output",controls,async()=>{const n=++revision;try{await navigator.clipboard.writeText(report());if(alive&&n===revision)status.textContent="Reference guidance copied."}catch{if(alive&&n===revision)status.textContent="Clipboard unavailable. Select the reference text manually."}});
 button("Reset",controls,()=>{filter.value=directory.categories[0];render()});
 filter.value=directory.categories[0];render();return {readOutput:()=>alive?report():"",destroy(){alive=false;revision++;root.replaceChildren()}};
}};
