"use strict";
(function(root){
const routes=Object.freeze({
 "support-case-workbench":["data-redaction-tool","incident-report-builder","escalation-and-handover-builder","knowledge-base-article-builder"],
 "data-investigation-workbench":["data-redaction-tool","incident-report-builder","escalation-and-handover-builder","support-case-workbench"],
 "integration-investigation-manager":["data-redaction-tool","incident-report-builder","escalation-and-handover-builder","support-case-workbench"],
 "windows-investigation-manager":["data-redaction-tool","incident-report-builder","escalation-and-handover-builder","support-case-workbench"],
 "log-investigation-manager":["log-redaction-workbench","incident-report-builder","escalation-and-handover-builder","support-case-workbench"],
 "log-redaction-workbench":["escalation-and-handover-builder"],
 "sql-advanced-query-builder":["sql-advanced-formatter","sql-query-explainer","sql-advanced-safety-checker","sql-scratchpad"],
 "sql-advanced-formatter":["sql-query-explainer","sql-advanced-safety-checker","sql-scratchpad"],
 "sql-scratchpad":["sql-advanced-formatter","sql-advanced-safety-checker"],
 "sql-modification-preview":["sql-advanced-safety-checker"],
 "dns-resolver-comparison":["network-investigation-manager"],
 "email-dns-inspector":["network-investigation-manager"],
 "dns-delegation-inspector":["network-investigation-manager"],
 "domain-registration-evidence-inspector":["network-investigation-manager"],
 "tls-certificate-evidence-inspector":["network-investigation-manager"],
 "http-cache-evidence-inspector":["network-investigation-manager"],

 "website-connectivity-workbench":["network-investigation-manager"],
 "har-timeline-workbench":["network-investigation-manager"],
 "packet-export-evidence-inspector":["network-investigation-manager"],
 "network-latency-comparison":["network-investigation-manager"],
 "network-investigation-manager":["escalation-and-handover-builder","support-case-workbench"],
 "sql-query-builder":["sql-formatter","sql-safety-checker"],
 "sql-formatter":["sql-safety-checker"],
 "list-and-data-cleaner":["sql-in-clause-generator","data-redaction-tool"],
 "csv-viewer":["data-format-converter","data-redaction-tool"],
 "data-format-converter":["data-redaction-tool"],
 "json-formatter-and-validator":["data-redaction-tool"],
 "log-analyser":["data-redaction-tool"],
 "system-information-analyser":["data-redaction-tool"],
 "http-header-analyser":["data-redaction-tool"],
 "dns-record-inspector":["data-redaction-tool"],
 "data-redaction-tool":["escalation-and-handover-builder"],
 "data-anonymisation-tool":["escalation-and-handover-builder"]
});
for(const v of Object.values(routes))Object.freeze(v);
const limits=Object.freeze({"support-case-workbench":50000,"knowledge-base-article-builder":50000,"log-redaction-workbench":100000,"incident-report-builder":50000,"sql-advanced-formatter":500000,"sql-query-explainer":500000,"sql-advanced-safety-checker":500000,"sql-scratchpad":100000,"network-investigation-manager":200000,"sql-formatter":500000,"sql-safety-checker":500000,"sql-in-clause-generator":500000,"data-format-converter":1000000,"data-redaction-tool":100000,"escalation-and-handover-builder":50000});
const fields=Object.freeze({"support-case-workbench":"Temporary evidence review staging (manual addition)","knowledge-base-article-builder":"References / review date","log-redaction-workbench":"Text to redact","incident-report-builder":"Investigation","sql-advanced-formatter":"SQL input; choose matching dialect","sql-query-explainer":"SQL input; choose matching dialect","sql-advanced-safety-checker":"SQL input; choose matching dialect","sql-scratchpad":"Scratchpad SQL; choose matching dialect","network-investigation-manager":"Reviewed evidence JSON (manual addition)","escalation-and-handover-builder":"Investigation and evidence","data-redaction-tool":"Original text","data-format-converter":"Input (JSON source, CSV output initially)","sql-formatter":"Input","sql-safety-checker":"Input","sql-in-clause-generator":"Input (text values, one per line initially)"});
function destinations(source){return Object.hasOwn(routes,source)?routes[source]:[]}
function validate(source,destination,value){
 if(!destinations(source).includes(destination)||!Object.hasOwn(limits,destination))throw Error("Unsupported transfer.");
 if(typeof value!=="string"||!value.trim())throw Error("Process input first; no non-empty output to send.");
 if(value.length>limits[destination])throw Error("Output exceeds destination limit of "+limits[destination].toLocaleString("en-GB")+" characters. Reduce it at source.");
 if(/\r/.test(value))throw Error("Transfer refused before clearing the source: destination text fields cannot preserve CR or CRLF exactly. If appropriate, prepare LF text explicitly and review it again.");
 if(destination==="support-case-workbench"&&/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value))throw Error("Transfer refused: case staging requires valid Unicode text.");
 return value;
}
function send({source,destination,readOutput,confirm,deliver}){
 const value=validate(source,destination,readOutput(destination));
 if(!confirm(value.length))return false;
 if(readOutput(destination)!==value)throw Error("Output changed; review and try again.");
 deliver(value);return true;
}
function receive(field,value,invalidate){
 if(typeof value!=="string"||!value.trim()||!field||field.value!=="")throw Error("Destination input is unavailable or not empty.");
 field.value=value;if(field.value!==value){field.value="";invalidate();throw Error("Destination could not preserve text exactly.");}invalidate();field.focus();
}
function mount(panel,{source,registry,readOutput,confirm,deliver}){
 panel.replaceChildren();const options=destinations(source).map(id=>registry.find(t=>t.id===id&&t.status==="Available")).filter(Boolean);
 panel.hidden=!options.length||typeof readOutput!=="function";if(panel.hidden)return;
 const make=(tag,text,parent=panel)=>{const e=document.createElement(tag);e.textContent=text||"";parent.append(e);return e};
 make("h3","Send output to…");make("p","Review the output before transferring. Text may still contain sensitive data. Transfer stays in this tab; the current utility is cleared and the destination does not run automatically. Save or export any authorised copy you need before confirming: if delivery fails after clearing the source, there is no retained recovery copy. CR and CRLF text is refused before clearing the source. Independent security testing is recommended before using connected workflows for sensitive data.");
 if(source.startsWith("sql-")&&options.some(t=>t.sqlMode))make("p","SQL text only: retain any parameter definitions separately and select the correct destination dialect. Simulation reports are not SQL and cannot be transferred here.");
 const label=make("label","Destination utility"),select=make("select","",label);for(const t of options){const o=make("option",t.name,select);o.value=t.id}
 select.value=options[0].id;
 const detail=make("p","");detail.className="muted";const refresh=()=>{detail.textContent="Destination field: "+fields[select.value]};select.addEventListener("change",refresh);refresh();
 const button=make("button","Send output to…");button.type="button";const status=make("p");status.setAttribute("role","status");
 button.addEventListener("click",()=>{status.textContent="";const destination=select.value,t=options.find(x=>x.id===destination);if(!t){status.textContent="Choose an available destination.";return}try{const sent=send({source,destination,readOutput,confirm:n=>confirm("Transfer "+n+" characters to "+t.name+" — "+fields[destination]+"? The current utility will be cleared, even if delivery fails. Save or export an authorised copy first if needed. Review sensitive data first. No automatic processing."+ (source==="support-case-workbench"?" Saved encrypted records remain; unsaved and temporary case data are discarded. Export or save first if needed.":"")+""),deliver:value=>deliver(destination,value)});if(!sent)status.textContent="Transfer cancelled. Source unchanged."}catch(e){status.textContent=e instanceof Error?e.message:"Transfer failed."}});
}
const api=Object.freeze({destinations,validate,send,receive,mount,limits,fields});
if(typeof module!=="undefined")module.exports=api;else root.toolboxConnected=api;
})(typeof window!=="undefined"?window:globalThis);
