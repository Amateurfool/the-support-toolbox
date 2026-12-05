"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel;
const {limits,fail,fields,scalarText,bytes,own}=m;
const scenarios=Object.freeze([
 ["bad-request","400 Bad Request","Reported status or error evidence","Malformed syntax, missing required field, request framing or media type","Compare the documented request and restricted schema; inspect selected error fields."],
 ["unauthorised","401 Unauthorized","Reported status, challenge presence and scheme","Missing, expired or inappropriate authentication","Confirm authorised authentication configuration elsewhere; never paste live credentials."],
 ["forbidden","403 Forbidden","Reported status and supplied permission evidence","Scope, permission, resource policy or access context","Review authorised permissions and provider documentation; do not bypass controls."],
 ["not-found","404 Not Found","Reported status and documented endpoint metadata","Wrong path, version, resource or concealed existence","Compare selected endpoint and method metadata without probing."],
 ["media-type","415 Unsupported Media Type","Declared media type and supplied body syntax","Unsupported encoding, content type or payload format","Use Content Type Inspector and restricted local validators."],
 ["rate-limit","429 Too Many Requests","Reported status and Retry-After/quota evidence","Provider rate limit, quota or concurrent usage","Use Rate Limit & Retry Inspector; do not automatically repeat requests."],
 ["server-error","500 Internal Server Error","Reported status and selected error evidence","Application or dependency failure","Use authorised logs and correlation context; do not infer root cause from status."],
 ["gateway","502 / 503 / 504","Reported gateway/upstream status and timings","Upstream response, availability or timeout problem","Compare local HAR/log evidence; no assumption about responsibility or operation completion."],
 ["unexpected-data","Unexpected response data","Supplied body and documented contract","Schema, mapping, version or field differences","Compare response structure and supported contract metadata."],
 ["webhook","Webhook failure","Supplied event and reported delivery observations","Payload, routing, authentication or receiver problem","Use local fictional payload/simulation and authorised external delivery evidence."],
 ["soap","SOAP integration failure","Supplied envelope, namespace, action and fault evidence","Envelope version, namespace, action or contract mismatch","Review synthetic SOAP templates and supported local XML evidence."],
 ["browser","Browser-only API failure","Reported browser/network evidence","CORS, mixed content, preflight or other browser policy","Use existing HTTP/HAR tools; never bypass browser security policy."],
 ["intermittent","Intermittent integration failure","Comparable reported timings, statuses and correlation context","Retries, quotas, pagination or dependency differences","Compare selected evidence and separate observations from hypotheses."]
]);
function workflow(id){
 const e=scenarios.find(x=>x[0]===id);if(!e)fail("UNKNOWN_SCENARIO");
 return {id,label:e[1],observations:e[2],possibleExplanations:e[3],suggestedChecks:e[4],limitations:["Guided checklist only. Possibilities are not established findings; no live diagnostics or remediation."]};
}
function scenarioList(){return scenarios.map(([id,label])=>({id,label}))}
const FORMAT="support-toolbox-api-investigation",VERSION=1,sourceId=/^api-[1-9][0-9]{0,8}$/,noteId=/^note-[1-9][0-9]{0,8}$/;
const sourceKinds=new Set(["json","xml","response","request","schema","openapi","manual","synthetic"]);
const origins=new Set(["manual","imported","synthetic"]);
function sourceProjection(s){
 fields(s,["id","kind","profile","origin","bytes"]);
 if(typeof s.id!=="string"||!sourceId.test(s.id)||!sourceKinds.has(s.kind)||!origins.has(s.origin)||!Number.isSafeInteger(s.bytes)||s.bytes<0||s.bytes>limits.sourceBytes||typeof s.profile!=="string"||!/^[a-z0-9-]{1,64}$/.test(s.profile))fail("INVALID_SOURCE_SUMMARY");
 return {id:s.id,kind:s.kind,profile:s.profile,origin:s.origin,bytes:s.bytes};
}
function validNote(n){
 fields(n,["id","kind","text","references","private"]);
 if(typeof n.id!=="string"||!noteId.test(n.id)||!["observation","hypothesis"].includes(n.kind)||typeof n.private!=="boolean")fail("INVALID_NOTE");
 scalarText(n.text,4096);
 if(!n.text.trim()||!Array.isArray(n.references)||n.references.length>8||n.references.some(id=>typeof id!=="string"||!sourceId.test(id))||new Set(n.references).size!==n.references.length)fail("INVALID_NOTE_REFERENCE");
 return {id:n.id,kind:n.kind,text:n.text,references:n.references.slice(),private:n.private};
}
function noteLimits(notes){
 if(notes.filter(n=>n.kind==="observation").length>200||notes.filter(n=>n.kind==="hypothesis").length>200||notes.reduce((n,x)=>n+x.references.length,0)>500)fail("INVESTIGATION_NOTE_LIMIT");
 if(new TextEncoder().encode(JSON.stringify(notes)).length>limits.reportBytes)fail("INVESTIGATION_NOTE_BYTES");
}
function manager(){
 let notes=[],restoredSources=[],next=1;
 function list(active){const resolved=new Set(active.map(s=>s.id));return notes.map(n=>({...n,references:n.references.map(id=>({id,resolved:resolved.has(id)}))}))}
 function add(input,active){
  fields(input,["kind","text","references","private"]);const n=validNote({...input,id:"note-"+next});
  const sourceIds=new Set([...active,...restoredSources].map(s=>s.id));if(n.references.some(id=>!sourceIds.has(id)))fail("UNKNOWN_SOURCE_REFERENCE");
  const candidate=[...notes,n];noteLimits(candidate);notes=candidate;next++;return list(active);
 }
 function remove(id,active){if(!notes.some(n=>n.id===id))fail("UNKNOWN_NOTE");notes=notes.filter(n=>n.id!==id);return list(active)}
 function update(input,active){
  const n=validNote(input);if(!notes.some(x=>x.id===n.id))fail("UNKNOWN_NOTE");
  const sourceIds=new Set([...active,...restoredSources].map(s=>s.id));if(n.references.some(id=>!sourceIds.has(id)&&!notes.find(x=>x.id===n.id).references.includes(id)))fail("UNKNOWN_SOURCE_REFERENCE");
  const candidate=notes.map(x=>x.id===n.id?n:x);noteLimits(candidate);notes=candidate;return list(active)
 }
 function prepare(active,selected=[]){
  if(!Array.isArray(selected)||selected.length>400||selected.some(id=>typeof id!=="string"||!noteId.test(id))||new Set(selected).size!==selected.length)fail("INVALID_REVIEW_SELECTION");
  const selectedNotes=selected.map(id=>{const n=notes.find(x=>x.id===id);if(!n||n.private)fail("PRIVATE_OR_UNKNOWN_NOTE");return {id:n.id,kind:n.kind,text:n.text,references:n.references.slice()}});
  const live=active.map(sourceProjection),liveIds=new Set(live.map(s=>s.id));
  const summaries=[...live,...restoredSources.filter(s=>!liveIds.has(s.id)).map(sourceProjection)];if(summaries.length>limits.sources)fail("SNAPSHOT_SOURCE_LIMIT");
  const snapshot={format:FORMAT,version:VERSION,sources:summaries,notes:selectedNotes};
  const json=JSON.stringify(snapshot,null,2);bytes(json,limits.reportBytes);
  const lines=["API & Integration investigation — reviewed local summary","No live requests or independent authentication; evidence may remain sensitive.","Source summaries:"];
  for(const s of summaries)lines.push(s.id+" | "+s.kind+" | "+s.origin+" | "+s.bytes+" bytes"+(liveIds.has(s.id)?"":" | unresolved original evidence"));
  lines.push("Observations and hypotheses (explicitly selected):");
  for(const n of selectedNotes)lines.push(n.kind.toUpperCase()+" "+n.id+": "+n.text+(n.references.length?" | refs: "+n.references.map(id=>id+(liveIds.has(id)?"":" (unresolved)")).join(", "):""));
  if(!selectedNotes.length)lines.push("None selected.");
  const text=lines.join("\n");bytes(text,limits.reportBytes);
  return {json,text,limitations:["Review exact selected output; free text and source metadata may still identify systems.","No raw input, private notes or original evidence recovery."]};
 }
 function restore(text,active){
  // Strict duplicate-key and safe-number preflight before parsing native projected metadata.
  const lexical=m.parseJSON(text,{maxBytes:limits.reportBytes});
  const root=lexical.kind==="object"?lexical.value:null;
  if(!root||root.version?.kind!=="number"||m.compareNumber(root.version.value,String(VERSION))!==0||root.sources?.kind!=="array")fail("INVALID_SNAPSHOT");
  for(const entry of root.sources.value){const count=entry.kind==="object"?entry.value.bytes:null;if(count?.kind!=="number")fail("INVALID_SOURCE_SUMMARY");const exact=m.decimal(count.value);if(exact.scale<0||m.compareNumber(count.value,"0")<0||m.compareNumber(count.value,String(limits.sourceBytes))>0)fail("INVALID_SOURCE_SUMMARY")}

  let snap;try{snap=JSON.parse(text.replace(/^\ufeff/,""))}catch{fail("INVALID_SNAPSHOT")}
  fields(snap,["format","version","sources","notes"]);if(snap.format!==FORMAT||snap.version!==VERSION||!Array.isArray(snap.sources)||snap.sources.length>limits.sources||!Array.isArray(snap.notes)||snap.notes.length>400||active.length)fail("INVALID_OR_NONEMPTY_RESTORE");
  const s=snap.sources.map(sourceProjection),ids=new Set(s.map(x=>x.id));if(ids.size!==s.length||s.reduce((n,x)=>n+x.bytes,0)>limits.totalBytes)fail("DUPLICATE_OR_EXCESS_SNAPSHOT_SOURCES");
  const n=snap.notes.map(x=>{fields(x,["id","kind","text","references"]);return validNote({...x,private:false})});
  if(new Set(n.map(x=>x.id)).size!==n.length)fail("DUPLICATE_SNAPSHOT_NOTES");
  noteLimits(n);
  const maxId=n.reduce((max,x)=>Math.max(max,Number(x.id.slice(5))),0);
  if(maxId>=999999999)fail("NOTE_ID_LIMIT");
  notes=n;restoredSources=s;next=maxId+1;
  return {notes:list(active),restoredSources:s.map(x=>({...x})),limitations:["Original evidence not restored; references unresolved."]};
 }
 function clear(){notes=[];restoredSources=[];next=1}
 function restoredMax(){return Math.max(0,...restoredSources.map(x=>Number(x.id.slice(4))),...notes.flatMap(n=>n.references.map(id=>Number(id.slice(4)))))}
 function restoredCount(){return restoredSources.length}
 function restoredBytes(){return restoredSources.reduce((n,s)=>n+s.bytes,0)}
 return Object.freeze({list,add,update,remove,prepare,restore,clear,restoredMax,restoredCount,restoredBytes});
}
const api=Object.freeze({scenarioList,workflow,manager});
if(node)module.exports=api;else root.toolboxApiInvestigation=api;
})(typeof self!=="undefined"?self:globalThis);
