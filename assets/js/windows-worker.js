"use strict";
importScripts("windows-model.js","windows-parser.js","windows-system.js");
const M=WindowsModel,P=WindowsParser,S=WindowsSystem,{L,fail}=M;
let generation=null,revision=0,next=1,sources=[],busy=false;
const summary=()=>({sources:sources.map(({records,...x})=>x),bytes:sources.reduce((n,s)=>n+s.bytes,0),records:sources.reduce((n,s)=>n+s.records.length,0),limits:L});
const error=(e)=>({code:typeof e?.code==="string"&&/^[A-Z_]{1,40}$/.test(e.code)?e.code:"PROCESSING_FAILED"});
function find(id){const s=sources.find(x=>x.id===id);if(!s)fail("SOURCE_NOT_FOUND");return s;}
async function operation(op,a){
switch(op){
case "init":case "status":return summary();
case "import":{
if(sources.length>=L.sources)fail("SOURCE_LIMIT");if(!a||typeof a!=="object")fail("INVALID_INPUT");
let txt,encoding,bytes;if(typeof a.text==="string"){if(a.text.length>L.source)fail("SOURCE_LIMIT");bytes=M.bytes(a.text);txt=a.text;encoding="utf-8";}else if(a.blob instanceof Blob){bytes=a.blob.size;if(bytes>L.source)fail("SOURCE_LIMIT");const dec=P.decode(new Uint8Array(await a.blob.arrayBuffer()),a.encoding);txt=dec.text;encoding=dec.encoding;}else fail("INVALID_INPUT");
if(bytes>L.source||summary().bytes+bytes>L.total)fail("SOURCE_LIMIT");
const parsed=P.parse(txt,a.format,a.delimiter);const mapping=a.format==="systeminfo-list"?Object.fromEntries(Object.entries(S.systemMap).filter(([,v])=>parsed.headers.includes(v))):a.mapping;
if(a.format==="systeminfo-list"&&a.kind!=="system")fail("INVALID_PROFILE");
const records=S.project(parsed,a.kind,mapping,a.units);if(summary().records+records.length>L.records)fail("RECORD_LIMIT");
const id="S"+next++;sources.push({id,kind:a.kind,format:a.format,encoding,bytes,count:records.length,unknownLines:parsed.unknownLines||0,records:records.map(r=>({...r,sourceId:id,parseRevision:1}))});revision++;return summary();}
case "remove":find(a.id);sources=sources.filter(x=>x.id!==a.id);revision++;return summary();
case "page":return M.page(find(a.id).records,a.index,a.size);
case "analyse":return S.analyse(find(a.id).records,a.kind);
case "reset":sources=[];revision++;return summary();
default:fail("UNKNOWN_OPERATION");
}}
self.onmessage=async({data:d})=>{
if(!d||d.v!==1||typeof d.generation!=="string"||d.generation.length>128||!Number.isSafeInteger(d.requestId)||d.requestId<0)return;
const reply=(type,payload)=>self.postMessage({v:1,generation:d.generation,requestId:d.requestId,revision,type,payload});
if(generation===null&&d.op==="init"&&d.expectedRevision===0)generation=d.generation;
if(d.generation!==generation||d.expectedRevision!==revision){reply("error",{code:"STALE_REQUEST"});return;}
if(busy){reply("error",{code:"BUSY"});return;}busy=true;
try{const result=await operation(d.op,d.args||{});reply("result",result);}catch(e){reply("error",error(e));}finally{busy=false;}
};
