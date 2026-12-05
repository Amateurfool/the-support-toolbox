"use strict";
(function(g){
const M=g.WindowsModel,{fail}=M,base="https://learn.microsoft.com/en-us/";
const common="Authorised local Windows system only; visibility and access depend on edition and policy. No elevation or remote options. Review output before sharing.";
const cmd=(id,command,task,source,sensitive,output,limitations)=>Object.freeze({id,command,task,source:base+"windows-server/administration/windows-commands/"+source,shell:"CMD",platform:"Windows 11/10, Server 2025/2022/2019/2016 per documentation",access:common,sensitive,output,limitations,revision:1,reviewed:"2026-12-04"});
const ps=(id,command,task,source,sensitive,limitations)=>Object.freeze({id,command,task,source:base+"powershell/module/"+source,shell:"PowerShell",platform:"Windows PowerShell 5.1 / PowerShell 7.x where available; exact edition unverified",access:common,sensitive,output:"Objects displayed as text",limitations,revision:1,reviewed:"2026-12-04"});
const entries=Object.freeze([
cmd("systeminfo","systeminfo /fo LIST","System inventory","systeminfo","Machine/domain names and configuration","Text list","Selected English fields only; output may expose private details."),
cmd("tasklist","tasklist /fo CSV","Process snapshot","tasklist","Process and session names","CSV","Snapshot, not live CPU usage. Localised memory fields require explicit mapping."),
cmd("driverquery","driverquery /fo CSV","Reported driver inventory","driverquery","Driver metadata","CSV","Microsoft warns driverquery output can mislead; not verified driver package inventory."),
cmd("schtasks","schtasks /query /fo CSV","Task inventory","schtasks-query","Task names and status","CSV","No recurrence prediction or complete visibility guarantee."),
ps("get-service","Get-Service","Service inventory","microsoft.powershell.management/get-service?view=powershell-7","Service names and status","Mapped export prepared externally; properties differ by edition."),
ps("get-process","Get-Process","Process inventory","microsoft.powershell.management/get-process?view=powershell-7.5","Process names and resource data","CPU seconds cumulative, not current percentage."),
ps("get-computerinfo","Get-ComputerInfo","System inventory","microsoft.powershell.management/get-computerinfo?view=powershell-7.6","Host and system configuration","Potentially slow, introduced in 5.1."),
ps("get-volume","Get-Volume","Volume inventory","storage/get-volume?view=windowsserver2025-ps","Volume identities and capacity","Storage module availability varies; no health guarantee."),
ps("get-winevent","Get-WinEvent -LogName System -MaxEvents 100","Recent system events","microsoft.powershell.diagnostics/get-winevent?view=powershell-7.5","Event messages may contain sensitive data","Fixed local query; not complete log coverage.")
]);
function reference(shell){if(shell!==undefined&&!["CMD","PowerShell"].includes(shell))fail("INVALID_SHELL");return entries.filter(e=>!shell||e.shell===shell);}
function build(a){if(!a||typeof a!=="object"||Array.isArray(a)||Object.keys(a).some(k=>!["id","revision"].includes(k)))fail("INVALID_COMMAND_OPTIONS");const e=entries.find(x=>x.id===a.id);if(!e)fail("UNKNOWN_COMMAND");if(a.revision!==e.revision)fail("STALE_COMMAND");return {...e,warning:"Review-only text. Toolbox never executes commands. Confirm authorisation and output sensitivity."};}
const rules=[
["mutation",/^(?:remove|clear|set|new|add|stop|restart|start|disable|enable|unregister|register|install|uninstall|format|reset|rename|move|copy|out|export|invoke)-[a-z][a-z0-9-]*$/i],
["sensitive",/^(?:get-credential|read-host|convertto-securestring|runas|psexec|reg|sc|net|netsh|icacls|schtasks|diskpart|bcdedit|takeown)$/i],
["dynamic",/^(?:iex|invoke-expression|invoke-command|start-process|powershell(?:\.exe)?|pwsh(?:\.exe)?|cmd(?:\.exe)?|wscript|cscript|mshta|rundll32)$/i],
["remote-or-privileged",/^-(?:computername|cimsession|session|credential|verb|executionpolicy|encodedcommand|enc|asjob|authentication)$/i]
];
function inspect(s){M.text(s,M.L.script);if(M.bytes(s)>M.L.script)fail("SCRIPT_LIMIT");let findings=[],seen=new Set(),line=1,i=0,quote=null,block=false,unsupported=false,truncated=false;
const add=(kind,at)=>{const key=kind+":"+at;if(seen.has(key))return;if(findings.length>=500){truncated=true;return;}seen.add(key);findings.push({kind,line:at});};
while(i<s.length){const c=s[i],n=s[i+1];if(c==="\n"){line++;i++;continue;}
if(block){if(c==="#"&&n===">"){block=false;i+=2;}else i++;continue;}
if(quote){if(c.charCodeAt(0)===96&&quote==='"'){if(n==="\n")line++;i+=Math.min(2,s.length-i);continue;}if(c===quote){if(n===quote){i+=2;continue;}quote=null;}else if(quote==='"'&&c==="$")add("dynamic-string",line);i++;continue;}
if(c==="<"&&n==="#"){block=true;i+=2;continue;}
if(c==="#"){while(i<s.length&&s[i]!=="\n")i++;continue;}
if(c==="@"&&(n==='"'||n==="'")){add("unsupported-here-string",line);unsupported=true;break;}
if(c==='"'||c==="'"){quote=c;i++;continue;}
if(c.charCodeAt(0)===96||"$&|><;{}[]".includes(c)){add("dynamic-or-composed",line);if(c.charCodeAt(0)===96)unsupported=true;i++;continue;}
if(/[a-zA-Z0-9_.\\/-]/.test(c)){const start=i++;while(i<s.length&&/[a-zA-Z0-9_.\\/-]/.test(s[i]))i++;const t=s.slice(start,i);for(const [kind,re] of rules)if(re.test(t))add(kind,line);continue;}i++;}
if(quote||block){unsupported=true;add("unterminated-syntax",line);}return {findings,unsupported,truncated,warning:"Lexical heuristic only; not a PowerShell parser, execution simulation or safety approval. No recognised findings does not mean safe. Aliases, modules, dynamic syntax and indirect effects may be missed."};}
const directory=Object.freeze([
["Process Explorer","process-explorer/","Inspect processes and handles","Can terminate or alter processes and expose user data; reference only. No native import."],
["Process Monitor","procmon","Observe selected system activity","May collect sensitive paths, user and command data; capture overhead and driver/access requirements. No PML import."],
["Autoruns","autoruns/","Inspect startup configuration","Can disable or remove entries; no modification actions based on Toolbox findings. No ARN import."],
["RAMMap","rammap","Inspect memory allocation","May expose process/memory details and offers memory-altering operations; no native snapshot import."]
].map(([name,url,purpose,risks])=>Object.freeze({name,source:base+"sysinternals/downloads/"+url,purpose,platform:"Windows; check publisher requirements",installation:"External Microsoft tool; no bundled executable or auto-launch",access:"Use organisational approval and permitted access; some features may require privileges",risks,reviewed:"2026-12-04"})));
const builtIn=Object.freeze([
["Task Manager","troubleshoot/windows-server/support-tools/support-tools-task-manager","Inspect process and resource observations","Can end processes, change startup and create sensitive dumps; no native dump import."],
["Resource Monitor","windows/win32/perfctrs/about-performance-counters","Inspect resource observations","Can expose user and process data; no live integration."],
["Performance Monitor","troubleshoot/windows-server/support-tools/troubleshoot-issues-performance-monitor/","Inspect recorded performance evidence","Collection can consume resources and disclose system data; no BLG/ETL import."],
["Event Viewer","windows-server/administration/server-manager/view-and-configure-performance-event-and-service-data","Inspect event evidence","Logs may contain sensitive data; use existing Log Analysis selected export profiles; no EVTX."],
["Computer Management","troubleshoot/windows-client/performance/windows-based-computer-freeze-troubleshooting","Review system administration context","Administrative consoles can modify services, disks, accounts and tasks; reference only."]
].map(([name,url,purpose,risks])=>Object.freeze({name,source:base+url,purpose,platform:"Windows; features vary by edition",installation:"Built-in Windows reference; no automatic launch",access:"Authorised access only; no elevation advice",risks,reviewed:"2026-12-04"})));
g.WindowsCommands=Object.freeze({reference,build,inspect,directory:Object.freeze([...builtIn,...directory])});
})(globalThis);
