"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const {fail,fields,scalarText,limits:L}=m;
const scenarios=Object.freeze([
["CSV import failure","Inspect delimiter, quoting, header and record width.","A rejected profile may indicate malformed records or a wrong import profile.","Confirm source format; diagnose; compare explicit profiles."],
["Column count or delimiter","Compare candidate profiles and physical record locations.","Embedded separators or quotes may change logical widths.","Confirm expected columns; examine offending row; do not silently repair."],
["Duplicate records","Count exact records and selected keys separately.","Repeated exports or nonunique identifiers may create duplicates.","Check key meaning; inspect duplicate groups; retain originals."],
["Missing migration records","Compare authorised before/after datasets with explicit keys.","Unmatched records may reflect scope, filtering or migration gaps.","Confirm comparable scope; review ambiguous keys and unmatched rows."],
["Export discrepancies","Compare explicit mapping and exact typed values.","Different export formats or source versions may affect values.","Confirm field mapping, timing and scope; inspect changes."],
["Date consistency","Validate explicitly selected date/time profile.","Ambiguous order, invalid dates or missing offset may explain rejection.","Confirm source format and offset; preview controlled conversion."],
["Identifier consistency","Inspect text identity and exact composite keys.","Numeric coercion or case changes may affect identifiers.","Use text-preserving imports; compare exact values and duplicates."],
["Leading zeros","Inspect original textual identifiers.","Spreadsheet formatting or numeric conversion may remove zeros.","Check original exported text; never infer missing digits."],
["Hidden characters","Inspect selected code points and offsets.","Whitespace or control characters may affect literal matches.","Review original; preview a controlled change only if justified."],
["Encoding corruption","Inspect BOM and explicit strict decode.","Wrong character encoding may explain replacement or mojibake.","Confirm source encoding; compare authorised original bytes."],
["Line endings","Count physical CRLF/LF/CR and compare logical records.","Mixed endings or multiline quotes may affect import.","Check expected line format; distinguish physical and logical rows."],
["File format mismatch","Inspect recognised byte-prefix observations.","An extension can differ from the content type.","Review original source and format guidance; unknown is inconclusive."],
["Missing parents","Check explicit parent/child composite keys.","Orphans or duplicate parent keys may indicate mismatched scope.","Confirm schema and scope; inspect invalid and ambiguous keys."],
["Field mapping","Review explicit left/right column selection.","Different labels or formats may explain mismatches.","Check intended mapping and preview separate derived copies."],
["Blank, null and zero","Profile missing/null/empty/whitespace and numeric zero.","A transformation may conflate distinct states.","Confirm business meaning; validate selected constraints."],
["Numeric precision","Compare exact numeric tokens and identifiers.","Rounding or representation differences may affect values.","Check original export and numeric type; do not infer lost precision."],
["Corrected dataset","Preview allowlisted transformations and revalidate.","A proposed normalisation may introduce collisions.","Review changes and counts, commit derived copy, revalidate."],
["Synthetic reproduction","Generate labelled fictional fixtures with known defects.","Reproduction with synthetic data may help isolate observed behavior.","Record seed and expected results; distinguish simulation from real evidence."]
].map((a,i)=>Object.freeze({id:"DI"+String(i+1).padStart(2,"0"),title:a[0],observation:a[1],hypothesis:a[2],checks:a[3]})));
function scenario(id){const x=scenarios.find(s=>s.id===id);if(!x)fail("UNKNOWN_SCENARIO");return {...x,authorisation:"Use only fictional or authorised minimised evidence.",confirmed:"No finding confirmed by this guidance alone.",limitations:"Suggested checks are not proof of cause; review supported profiles and exact evidence before sharing."}}
function manager(){
 let notes=new Map(),next=1,restored=[];
 function summaries(sources){return sources.map(s=>({id:s.id,kind:s.kind,origin:s.origin,profile:s.profile,recordCount:s.recordCount,columnCount:s.columnCount,byteLength:s.byteLength,parents:(s.parents||[]).slice()}))}
 function add(a,active){fields(a,["kind","text","references"]);if(!["observation","hypothesis","confirmed","private"].includes(a.kind)||notes.size>=200)fail("NOTE_LIMIT_OR_KIND");scalarText(a.text,4096);if(!a.text.trim())fail("NOTE_REQUIRED");const refs=a.references??[];if(!Array.isArray(refs)||refs.length>20||new Set(refs).size!==refs.length||refs.some(id=>!active.some(s=>s.id===id)))fail("INVALID_REFERENCE");if([...notes.values()].reduce((n,x)=>n+x.references.length,0)+refs.length>500)fail("REFERENCE_LIMIT");const n={id:"note-"+next++,kind:a.kind,text:a.text,references:refs.slice()};notes.set(n.id,n);return n.id}
 function remove(id){if(!notes.delete(id))fail("UNKNOWN_NOTE")}
 function update(a,active){fields(a,["id","kind","text","references"]);const old=notes.get(a.id);if(!old)fail("UNKNOWN_NOTE");notes.delete(a.id);try{const id=add({kind:a.kind,text:a.text,references:a.references},active);const v=notes.get(id);notes.delete(id);notes.set(old.id,{...v,id:old.id})}catch(e){notes.set(old.id,old);throw e}}
 function list(active){return [...notes.values()].map(n=>({...n,references:n.references.map(id=>({id,resolved:active.some(s=>s.id===id)}))}))}
 function prepare(active,selected=[]){if(!Array.isArray(selected)||selected.length>200||new Set(selected).size!==selected.length)fail("INVALID_NOTE_SELECTION");const included=selected.map(id=>{const n=notes.get(id);if(!n||n.kind==="private")fail("PRIVATE_OR_UNKNOWN_NOTE");return {id:n.id,kind:n.kind,text:n.text,references:n.references.map(id=>({id,resolved:active.some(s=>s.id===id)}))}});
 const sources=summaries(active);const snap={format:"support-toolbox-data-investigation",version:1,sources,restored:restored.slice(),notes:included,limitations:["Metadata and explicitly selected notes only. No raw evidence included.","Restored source references are unresolved; source evidence cannot be recovered.","Review for residual sensitive information. Findings are not independently verified."]};
 const snapshot=JSON.stringify(snap,null,2);m.bytes(snapshot,L.reportBytes);
 const report=["DATA INVESTIGATION — REVIEW REQUIRED","Sources (generated IDs, aggregate metadata only)",...sources.map(s=>s.id+" | "+s.profile+" | "+s.recordCount+" records | "+s.columnCount+" columns | "+s.byteLength+" bytes"),...restored.map(s=>s.id+" | unresolved restored metadata | "+s.profile+" | "+s.recordCount+" reported records"),"Selected notes (user supplied)",...included.map(n=>n.kind.toUpperCase()+": "+n.text+" [references: "+n.references.map(r=>r.id+(r.resolved?"":" (unresolved)")).join(", ")+"]"),...snap.limitations].join("\n");m.bytes(report,L.reportBytes);return {report,snapshot}}
 function restore(text,active){m.parseJSON(text,{maxBytes:L.reportBytes,maxNodes:10000});let a;try{a=JSON.parse(text)}catch{fail("INVALID_SNAPSHOT")};fields(a,["format","version","sources","restored","notes","limitations"]);if(a.format!=="support-toolbox-data-investigation"||a.version!==1||!Array.isArray(a.sources)||a.sources.length>6||!Array.isArray(a.restored)||a.restored.length>6||!Array.isArray(a.notes)||a.notes.length>200)fail("INVALID_SNAPSHOT");
 if(active.length||notes.size||restored.length)fail("RESTORE_REQUIRES_EMPTY_SESSION");
 const r=[],newNotes=new Map();let count=0,ids=new Set(),remap=new Map();const unresolved=id=>{if(!remap.has(id)){if(remap.size>=512)fail("RESTORED_REFERENCE_LIMIT");remap.set(id,"restored-data-"+(remap.size+1))}return remap.get(id)};
 for(const s of [...a.sources,...a.restored]){fields(s,["id","kind","origin","profile","recordCount","columnCount","byteLength","parents"]);if(typeof s.id!=="string"||!/^(?:restored-)?data-[1-9][0-9]{0,8}$/.test(s.id)||ids.has(s.id)||r.length>=6)fail("INVALID_RESTORED_SOURCE");ids.add(s.id);if(!["table","structure","binary"].includes(s.kind)||!["manual","imported","synthetic","derived"].includes(s.origin)||!["delimited-v1","json-records-v1","ndjson-records-v1","plain-lines-v1","restricted-xml-structure-v1","binary","xlsx-stored-values-v1","ods-stored-values-v1","derived-v1"].includes(s.profile))fail("INVALID_RESTORED_SOURCE");
 for(const k of ["recordCount","columnCount","byteLength"])if(!Number.isSafeInteger(s[k])||s[k]<0||s[k]>(k==="recordCount"?L.rows:k==="columnCount"?L.columns:L.binaryBytes))fail("INVALID_RESTORED_SOURCE");
 if(!Array.isArray(s.parents)||s.parents.length>2||s.parents.some(p=>typeof p!=="string"||!/^(?:restored-)?data-[1-9][0-9]{0,8}$/.test(p)))fail("INVALID_RESTORED_SOURCE");r.push({...s,id:unresolved(s.id),parents:s.parents.map(unresolved)})}
 for(const n of a.notes){fields(n,["id","kind","text","references"]);if(!["observation","hypothesis","confirmed"].includes(n.kind)||!Array.isArray(n.references)||n.references.length>20)fail("INVALID_RESTORED_NOTE");scalarText(n.text,4096);const references=n.references.map(x=>{fields(x,["id","resolved"]);if(typeof x.id!=="string"||!/^(?:restored-)?data-[1-9][0-9]{0,8}$/.test(x.id)||typeof x.resolved!=="boolean")fail("INVALID_RESTORED_REFERENCE");return unresolved(x.id)});count+=references.length;if(count>500)fail("REFERENCE_LIMIT");const id="note-"+(newNotes.size+1);newNotes.set(id,{id,kind:n.kind,text:n.text,references})}
 restored=r;notes=newNotes;next=notes.size+1;return {restored:restored.slice(),notes:list([])}}
 function clear(){notes.clear();restored=[]}
 return Object.freeze({add,remove,update,list,prepare,restore,clear});
}
const api=Object.freeze({scenarios,scenario,manager});
if(node)module.exports=api;else root.toolboxInvestigationDataEvidence=api;
})(typeof self!=="undefined"?self:globalThis);
