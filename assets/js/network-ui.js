"use strict";
window.toolboxNetworkUI={mount(root,id){
if(id==="website-connectivity-workbench")return window.toolboxConnectivityUI.mount(root);
root.replaceChildren();const n=window.toolboxNetwork;const make=(tag,text,parent=root)=>{const el=document.createElement(tag);el.textContent=text||"";parent.append(el);return el};
const definitions={
"ip-address-and-subnet-calculator":["Enter IPv4/CIDR (192.168.1.50/24) or IPv4 and dotted netmask. /31 applies to point-to-point links.","192.168.1.50/24",s=>n.pretty(n.subnet(s))],
"url-and-uri-analyser":["Enter an absolute URL with a scheme. Nothing is opened or fetched. Query strings and paths can contain secrets.","https://example.test:8443/support?id=42&status=open#details",s=>n.pretty(n.url(s))],
"port-and-protocol-reference":["Search by port, protocol or service; empty input lists the built-in reference. Defaults are not evidence of running services.","1433",s=>n.reference(s,"ports")],
"ip-address-analyser":["Enter one IPv4 or IPv6 address. Classification is limited and does not establish reachability or ownership.","2001:db8::1",s=>n.pretty(n.ip(s))],
"dns-record-inspector":["Paste dig answer lines or supported nslookup-style output. No DNS requests are made.","example.test. 3600 IN A 192.0.2.1\nexample.test. 600 IN MX 10 mail.example.test.",s=>n.pretty(n.dns(s))],
"log-analyser":["Paste logs. Severity and timestamp detection are heuristic; one line is treated as one entry.","2026-01-01 12:00:00 ERROR Connection timed out\n2026-01-01 12:01:00 WARN Retry scheduled\n2026-01-01 12:02:00 INFO Connected",null],
"error-code-reference":["Search by code, platform or description. Empty input lists all entries. Meanings depend on the originating system.","SQL Server 18456",s=>n.reference(s,"errors")],
"ping-and-traceroute-analyser":["Paste English-language ping or traceroute output. Missing samples remain unknown; slow intermediate hops do not necessarily indicate faults.","Reply from 192.0.2.1: bytes=32 time<1ms TTL=64\nPackets: Sent = 4, Received = 3, Lost = 1 (25% loss),\nMinimum = 0ms, Maximum = 4ms, Average = 2ms",s=>n.pretty(n.pingTrace(s))],
"http-header-analyser":["Paste one HTTP header block. Selected credential headers are redacted from output, not input. Warnings require context.","HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 20\nCache-Control: no-store",s=>n.pretty(n.headers(s))],
"system-information-analyser":["Paste systeminfo or other colon-separated diagnostics. Reports can contain machine identifiers and personal information.","OS Name: Example OS\nSystem Type: x64-based PC\nTotal Physical Memory: 16 GB",s=>n.pretty(n.system(s))]
};
const commands={
"ip-address-and-subnet-calculator":["Windows: ipconfig /all","Linux: ip address","PowerShell: Get-NetIPAddress"],
"ip-address-analyser":["Windows: ipconfig /all","Linux: ip address","PowerShell: Get-NetIPAddress"],
"dns-record-inspector":["Windows: nslookup -type=MX example.test","Linux: dig example.test MX","PowerShell: Resolve-DnsName example.test -Type MX"],
"ping-and-traceroute-analyser":["Windows: ping -n 4 example.test; tracert example.test","Linux: ping -c 4 example.test; traceroute example.test","PowerShell: Test-Connection example.test -Count 4 (output varies by version)"],
"http-header-analyser":["Windows/Linux: curl -I https://example.test","PowerShell: (Invoke-WebRequest -Method Head https://example.test).Headers"],
"system-information-analyser":["Windows: systeminfo","Linux: lscpu (colon-separated fields)","PowerShell: Get-ComputerInfo (format as text)"],
"log-analyser":["Windows: use Event Viewer to copy relevant messages","Linux: journalctl -n 100","PowerShell: Get-WinEvent -MaxEvents 100 -LogName System (format as text)"]
};
const def=definitions[id];if(!def)throw Error("Unknown diagnostic utility");make("p",def[0]);if(commands[id]){const details=make("details");make("summary","Example commands (run separately on authorised systems)",details);make("p","Replace example.test with an authorised target. Commands are informational; the Toolbox never executes them.",details);for(const command of commands[id])make("p",command,details)}
let process=def[2];const fields=[];const field=(label,opts)=>{const l=make("label",label),el=make(opts?"select":"input","",l);if(opts)for(const v of opts){const o=make("option",v,el);o.value=v}fields.push(el);return el};
if(id==="log-analyser"){const q=field("Keyword"),level=field("Severity",["all","FATAL","CRITICAL","ERROR","WARN","INFO","DEBUG","TRACE","UNKNOWN"]),ts=field("Timestamp prefix (optional)");process=s=>n.pretty(n.logs(s,{query:q.value,level:level.value,timestamp:ts.value}))}
const example=make("button","Load synthetic example");example.type="button";const panel=make("div");const controller=window.toolboxWorkbench.mount(panel,{process,showError:true});const input=panel.querySelector("textarea");const invalidate=()=>input.dispatchEvent(new Event("input"));for(const el of fields)for(const event of ["input","change"])el.addEventListener(event,invalidate);example.addEventListener("click",()=>{input.value=def[1];invalidate();input.focus()});const reset=[...panel.querySelectorAll("button")].find(x=>x.textContent==="Reset");reset.addEventListener("click",()=>{for(const el of fields){if(el.tagName==="SELECT")el.selectedIndex=0;else el.value=""}});return {readOutput:()=>controller.readOutput(),acceptInput:value=>controller.acceptInput(value),destroy(){for(const el of fields)el.value="";controller.destroy();root.replaceChildren()}}
}};
