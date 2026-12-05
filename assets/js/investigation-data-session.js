"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const p=node?require("./investigation-data-parser.js"):root.toolboxInvestigationDataParser;
const spreadsheet=node?require("./investigation-data-spreadsheet.js"):root.toolboxInvestigationDataSpreadsheet;
const {limits:L,fail,fields,own}=m;
function makeSession(){
 let revision=0,next=1,items=new Map();
 function summary(){return {revision,sources:[...items.values()].map(s=>({...s.meta})),budget:m.budget([...items.values()].map(s=>s.meta))}}
 function get(id){if(typeof id!=="string"||!items.has(id))fail("UNKNOWN_SOURCE");return items.get(id)}
 async function add(a){
  fields(a,["text","blob","profile","encoding","options","origin"]);
  const origin=a.origin||"manual",profile=a.profile,encoding=a.encoding||"utf-8";
  if(!["manual","imported","synthetic"].includes(origin)||!["delimited","json","ndjson","plain","xml","binary","xlsx","ods"].includes(profile))fail("UNSUPPORTED_SOURCE");
  if(own(a,"text")===own(a,"blob"))fail("SELECT_ONE_SOURCE");
  const cap=profile==="binary"?L.binaryBytes:L.sourceBytes;
  const existing=[...items.values()].map(s=>s.meta);
  let raw,text,byteLength,decodedUnits=0,parsed;
  if(own(a,"blob")){
   if(!(a.blob instanceof Blob)||a.blob.size>cap)fail("SOURCE_LIMIT");
   byteLength=a.blob.size;
  }else{if(["binary","xlsx","ods"].includes(profile))fail("BINARY_BLOB_REQUIRED");byteLength=m.bytes(a.text,cap)}
  const meta={id:"data-"+next,kind:profile==="binary"?"binary":profile==="xml"?"structure":"table",origin,profile,encoding:["binary","xlsx","ods"].includes(profile)?null:encoding,byteLength,decodedUnits:0,recordCount:0,columnCount:0};
  m.budget([...existing,meta]);
  if(own(a,"blob")){
   raw=new Uint8Array(await a.blob.arrayBuffer());
   if(raw.length!==byteLength)fail("READ_LENGTH_MISMATCH");
   if(!["binary","xlsx","ods"].includes(profile)){text=p.decodeSource(raw,encoding).text;raw=null;}
  }else{text=a.text;meta.encoding="utf-8"}
  if(["xlsx","ods"].includes(profile)){
   fields(a.options,["sheet"]);if(!Number.isInteger(a.options.sheet))fail("SELECT_SHEET");const result=await spreadsheet.inspect(raw,profile,a.options.sheet);parsed=result.dataset;meta.sheet=a.options.sheet;meta.formulaCount=parsed.formulaCount;meta.profile=profile+"-stored-values-v1";meta.decodedUnits=parsed.decodedUnits;meta.recordCount=parsed.recordCount;meta.columnCount=parsed.columnCount;
  }else if(profile!=="binary"){
   decodedUnits=text.length;meta.decodedUnits=decodedUnits;m.budget([...existing,meta]);
   if(a.options!==undefined)fields(a.options,profile==="delimited"?["delimiter","header"]:[]);
   parsed=p.parse(text,profile,a.options||{});meta.profile=parsed.profile;meta.recordCount=parsed.recordCount||0;meta.columnCount=parsed.columnCount||0;
  }
  m.budget([...existing,meta]);
  items.set(meta.id,{meta:Object.freeze(meta),text,raw,parsed});next++;revision++;return summary();
 }
 function descendants(id){const ids=new Set([id]);let changed=true;while(changed){changed=false;for(const s of items.values())if(s.meta.parents?.some(p=>ids.has(p))&&!ids.has(s.meta.id)){ids.add(s.meta.id);changed=true}}return ids}
 function remove(id){get(id);for(const k of descendants(id))items.delete(k);revision++;return summary()}
 function addDerived(parsed,parents=[],origin="derived"){
  if(!Array.isArray(parents)||parents.length>2||new Set(parents).size!==parents.length)fail("INVALID_PARENTS");parents.forEach(get);if(!["derived","synthetic"].includes(origin))fail("INVALID_ORIGIN");const meta=Object.freeze({id:"data-"+next,kind:"table",origin,profile:parsed.profile,encoding:null,byteLength:parsed.byteLength,decodedUnits:parsed.decodedUnits,recordCount:parsed.recordCount,columnCount:parsed.columnCount,parents:Object.freeze(parents.slice()),history:Object.freeze((parsed.history||[]).map(h=>Object.freeze({...h})))});m.budget([...items.values()].map(s=>s.meta).concat(meta));items.set(meta.id,{meta,parsed});next++;revision++;return summary();
 }
 function reset(){items.clear();revision++;return summary()}
 function table(id){const x=get(id);if(x.meta.kind!=="table")fail("TABLE_REQUIRED");return x.parsed}
 return Object.freeze({summary,add,addDerived,remove,reset,get,table});
}
const api=Object.freeze({makeSession});
if(node)module.exports=api;else root.toolboxInvestigationDataSession=api;
})(typeof self!=="undefined"?self:globalThis);
