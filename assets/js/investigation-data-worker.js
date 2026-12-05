"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
if(!node)importScripts("api-model.js","api-xml.js","investigation-data-model.js","investigation-data-parser.js","investigation-data-zip.js","investigation-data-spreadsheet.js","investigation-data-session.js","investigation-data-explore.js","investigation-data-compare.js","investigation-data-quality.js","investigation-data-file.js","investigation-data-transform.js","investigation-data-evidence.js","investigation-data-export.js");
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const s=node?require("./investigation-data-session.js"):root.toolboxInvestigationDataSession;
const e=node?require("./investigation-data-explore.js"):root.toolboxInvestigationDataExplore;
const c=node?require("./investigation-data-compare.js"):root.toolboxInvestigationDataCompare;
const q=node?require("./investigation-data-quality.js"):root.toolboxInvestigationDataQuality;
const f=node?require("./investigation-data-file.js"):root.toolboxInvestigationDataFile;
const t=node?require("./investigation-data-transform.js"):root.toolboxInvestigationDataTransform;
const i=node?require("./investigation-data-evidence.js"):root.toolboxInvestigationDataEvidence;
const x=node?require("./investigation-data-export.js"):root.toolboxInvestigationDataExport;
const w=node?require("./investigation-data-spreadsheet.js"):root.toolboxInvestigationDataSpreadsheet;
const {fail,fields,limits:L}=m;
function makeWorker(){
 const session=s.makeSession(),investigation=i.manager();let generation=null,revision=0,last=0,busy=false,pending=null,token=0;
 const state=()=>({...session.summary(),revision});
 const active=()=>session.summary().sources;
 const tab=id=>session.table(id);
 const source=id=>session.get(id);
 function binary(id){const r=source(id);if(!(r.raw instanceof Uint8Array))fail("BINARY_SOURCE_REQUIRED");return r.raw}
 function text(id){const r=source(id);if(typeof r.text!=="string")fail("TEXT_SOURCE_REQUIRED");return r.text}
 function mutation(){pending=null;revision++}
 function envelope(v){fields(v,["v","generation","requestId","expectedRevision","op","args"]);if(v.v!==1||!Number.isSafeInteger(v.generation)||v.generation<1||!Number.isSafeInteger(v.requestId)||v.requestId<=last||!Number.isSafeInteger(v.expectedRevision)||v.expectedRevision!==revision||typeof v.op!=="string")fail("INVALID_OR_STALE_MESSAGE");if(generation===null){if(v.op!=="init")fail("INIT_REQUIRED")}else if(v.generation!==generation||v.op==="init")fail("STALE_GENERATION")}
 function prepare(dataset,parents,origin,summary){
  const meta={kind:"table",origin,byteLength:dataset.byteLength,decodedUnits:dataset.decodedUnits,recordCount:dataset.recordCount,columnCount:dataset.columnCount};
  m.budget([...active(),meta]);pending={token:++token,revision,dataset,parents,origin};
  return {token:pending.token,revision,...summary,preview:e.page(dataset,{pageSize:10})};
 }
 async function dispatch(message){
 const reply=(type,payload)=>({v:1,generation:message?.generation,requestId:message?.requestId,revision,type,payload});
 if(busy)return reply("error",{code:"WORKER_BUSY"});busy=true;
 try{envelope(message);last=message.requestId;const a=message.args;let result;
 if(message.op!=="transformCommit"&&message.op!=="status")pending=null;
 switch(message.op){
 case "init":fields(a,[]);generation=message.generation;result=state();break;
 case "status":fields(a,[]);result=state();break;
 case "import":result=await session.add(a);mutation();result=state();break;
 case "remove":fields(a,["id"]);session.remove(a.id);mutation();result=state();break;
 case "reset":fields(a,[]);session.reset();investigation.clear();mutation();result=state();break;
 case "page":fields(a,["id","options"]);result=e.page(tab(a.id),a.options);break;
 case "detail":fields(a,["id","ordinal","column"]);result=e.detail(tab(a.id),a.ordinal,a.column);break;
 case "profile":fields(a,["id"]);result=e.profile(tab(a.id));break;
 case "schema":fields(a,["id"]);{const v=source(a.id);result=v.meta.kind==="structure"?v.parsed:e.schema(tab(a.id));}break;
 case "diagnose":fields(a,["text","header"]);result=e.diagnose(a.text,a.header);break;
 case "compare":case "reconcile":fields(a,["left","right","options"]);result=c.compare(tab(a.left),tab(a.right),a.options);break;
 case "duplicates":fields(a,["id","options"]);result=c.duplicate(tab(a.id),a.options);break;
 case "relationship":fields(a,["parent","child","options"]);result=c.relationship(tab(a.parent),tab(a.child),a.options);break;
 case "mapping":fields(a,["left","right","pairs"]);{const l=tab(a.left),r=tab(a.right);const sample=e.page(l,{pageSize:3}).rows;result=c.mapping(l,r,a.pairs).map(({left,right,li,ri})=>({left,right,leftLabel:l.columns[li].label,rightLabel:r.columns[ri].label,sourceSample:sample.map(row=>({ordinal:row.ordinal,cell:row.cells[li]}))}));}break;
 case "quality":fields(a,["id"]);result=e.quality(tab(a.id));break;
 case "validate":fields(a,["id","rules"]);result=q.validate(tab(a.id),a.rules);break;
 case "types":case "dates":fields(a,["id","column","type","profile"]);result=q.validate(tab(a.id),[{kind:"type",column:a.column,type:message.op==="dates"?"date":a.type,...(a.profile===undefined?{}:{profile:a.profile})}]);break;
 case "characters":fields(a,["id","column"]);result=q.characters(tab(a.id),a.column);break;
 case "signature":fields(a,["id","extension"]);result=f.signature(binary(a.id),a.extension);break;
 case "hex":fields(a,["id","offset","count"]);result=f.hex(binary(a.id),a.offset,a.count);break;
 case "encoding":fields(a,["id","encoding"]);result=f.encoding(binary(a.id),a.encoding);break;
 case "lines":fields(a,["id"]);result=f.lines(text(a.id));break;
 case "fileCompare":fields(a,["left","right"]);result=await f.compare(binary(a.left),binary(a.right));break;
 case "spreadsheet":fields(a,["id","format"]);result=await w.inspect(binary(a.id),a.format);break;
 case "transformPreview":fields(a,["id","steps"]);{const r=t.transform(tab(a.id),a.steps);const {dataset,...summary}=r;result=prepare(dataset,[a.id],"derived",summary)}break;
 case "splitPreview":fields(a,["id","start","end"]);{const r=t.split(tab(a.id),a.start,a.end);result=prepare(r,[a.id],"derived",{after:{rows:r.recordCount,columns:r.columnCount}})}break;
 case "splitGroupPreview":fields(a,["id","column","kind","value"]);{const r=t.splitGroup(tab(a.id),a.column,a.kind,a.value);result=prepare(r,[a.id],"derived",{after:{rows:r.recordCount,columns:r.columnCount}})}break;
 case "appendPreview":fields(a,["left","right","pairs"]);{const r=t.append(tab(a.left),tab(a.right),a.pairs);result=prepare(r,[a.left,a.right],"derived",{after:{rows:r.recordCount,columns:r.columnCount}})}break;
 case "syntheticPreview":fields(a,["seed","rows","defects","template"]);{const r=t.synthetic(a);result=prepare(r,[],"synthetic",{after:{rows:r.recordCount,columns:r.columnCount},warnings:["Fictional synthetic data only."]})}break;
 case "transformCommit":fields(a,["token"]);if(!pending||pending.token!==a.token||pending.revision!==revision)fail("STALE_PREVIEW");session.addDerived(pending.dataset,pending.parents,pending.origin);mutation();result=state();break;
 case "discardPreview":fields(a,[]);pending=null;result={discarded:true};break;
 case "scenarioList":fields(a,[]);result=i.scenarios.map(({id,title})=>({id,title}));break;
 case "scenario":fields(a,["id"]);result=i.scenario(a.id);break;
 case "notes":fields(a,[]);result=investigation.list(active());break;
 case "noteAdd":result={id:investigation.add(a,active())};mutation();break;
 case "noteUpdate":investigation.update(a,active());mutation();result={updated:true};break;
 case "noteRemove":fields(a,["id"]);investigation.remove(a.id);mutation();result={removed:true};break;
 case "prepareReport":fields(a,["selected","format"]);{if(!["report","snapshot"].includes(a.format))fail("INVALID_REPORT_FORMAT");const r=investigation.prepare(active(),a.selected);result={text:r[a.format],format:a.format,revision,limitations:["Explicitly review exact output; private notes and raw rows are omitted by default."]}}break;
 case "restore":fields(a,["text"]);result=investigation.restore(a.text,active());mutation();break;
 case "export":fields(a,["id","profile"]);result={...x.exportData(tab(a.id),a.profile),revision};break;
 default:fail("UNSUPPORTED_OPERATION");
 }
 const bound=message.op==="export"?6*1048576:message.op==="prepareReport"?2*1048576:message.op==="notes"||message.op==="restore"?2*1048576:524288;
 if(new TextEncoder().encode(JSON.stringify(result)).length>bound)fail("RESULT_LIMIT");
 return reply("result",result)
 }catch(e){return reply("error",{code:typeof e?.code==="string"?e.code:"OPERATION_FAILED"})}finally{busy=false}
 }
 return Object.freeze({dispatch});
}
if(node)module.exports={makeWorker};else{const worker=makeWorker();root.onmessage=async e=>root.postMessage(await worker.dispatch(e.data))}
})(typeof self!=="undefined"?self:globalThis);
