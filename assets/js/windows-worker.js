"use strict";
importScripts("windows-model.js","windows-parser.js","windows-system.js","windows-admin.js","windows-registry.js","windows-commands.js","windows-workflows.js","windows-evidence.js");
const M=WindowsModel,P=WindowsParser,S=WindowsSystem,A=WindowsAdmin,R=WindowsRegistry,{L,fail}=M;
let generation=null,revision=0,next=1,sources=[],busy=false;
const evidence=WindowsEvidence.newStore();
const ids=()=>sources.map(s=>s.id);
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
const parsed=a.format==="registry"?{rows:R.parse(txt)}:P.parse(txt,a.format,a.delimiter);const mapping=a.format==="task-xml"?Object.fromEntries(parsed.headers.map(k=>[k,k])):a.format==="systeminfo-list"?Object.fromEntries(Object.entries(S.systemMap).filter(([,v])=>parsed.headers.includes(v))):a.mapping;
if(a.format==="systeminfo-list"&&a.kind!=="system"||a.format==="task-xml"&&a.kind!=="startup")fail("INVALID_PROFILE");
const records=a.format==="registry"&&a.kind==="registry"?parsed.rows:(M.own(S.defs,a.kind)?S:A).project(parsed,a.kind,mapping,a.units);if(summary().records+records.length>L.records)fail("RECORD_LIMIT");
const id="S"+next++;sources.push({id,kind:a.kind,format:a.format,encoding,bytes,origin:a.origin==="synthetic"?"synthetic":typeof a.text==="string"?"pasted":"file",count:records.length,unknownLines:parsed.unknownLines||0,records:records.map(r=>({...r,sourceId:id,parseRevision:1}))});revision++;return summary();}
case "remove":find(a.id);sources=sources.filter(x=>x.id!==a.id);revision++;return summary();
case "page":{const s=find(a.id);const rows=s.kind==="environment"&&a.reveal!==true?s.records.map(r=>({...r,fields:{...r.fields,value:{status:r.fields.value.status,value:null,hidden:true}}})):s.records;return M.page(rows,a.index,a.size);}
case "reference":return WindowsCommands.reference(a.shell);
case "build":return WindowsCommands.build(a);
case "scriptInspect":return WindowsCommands.inspect(a.text);
case "directory":return WindowsCommands.directory;
case "workflow":return WindowsWorkflows.get(a.id);
case "noteAdd":{const id=evidence.add(a.kind,a.text,a.refs||[],ids());revision++;return {id};}
case "noteRemove":evidence.remove(a.id);revision++;return {};
case "notes":return evidence.list(ids(),a.index,a.size);
case "prepareReport":return evidence.prepare(sources,a.selected||[]);
case "restoreReport":{const r=evidence.restore(a.text);revision++;return r;}
case "restored":return evidence.restored();
case "synthetic":return WindowsEvidence.synthetic(a.kind,a.seed,a.count);
case "analyse":return (M.own(S.defs,a.kind)?S:A).analyse(find(a.id).records,a.kind);
case "path":return A.path(a.text);
case "errorCode":return A.errorCode(a.text,a.family,a.radix);
case "aclNotation":return A.aclNotation(a.text);
case "graph":{if(!Array.isArray(a.ids)||a.ids.length> L.sources||new Set(a.ids).size!==a.ids.length)fail("INVALID_INPUT");const g=A.graph(a.ids.flatMap(id=>find(id).records),a.policy);return {nodeCount:g.nodes.length,edgeCount:g.edges.length,duplicates:g.duplicates,malformed:g.malformed,cycleCount:g.cycleEdges.length,nodes:M.page(g.nodes,a.index,a.size),edges:M.page(g.edges,a.edgeIndex,a.size),warning:g.warning};}
case "compare":{const l=find(a.left),r=find(a.right);if(l.kind!==r.kind)fail("INCOMPATIBLE_SOURCES");if(l.kind==="environment"&&a.key!=="name")fail("INVALID_FIELDS");const fields=(S.defs[l.kind]||A.definitions[l.kind]);if(l.kind!=="registry"&&(!fields||!fields.includes(a.key)||!Array.isArray(a.fields)||!a.fields.length||a.fields.some(k=>!fields.includes(k))||new Set(a.fields).size!==a.fields.length))fail("INVALID_FIELDS");const result=l.kind==="registry"?R.compare(l.records,r.records,a.view):A.compare(l.records,r.records,a.key,a.policy,a.fields);const {rows,...rest}=result;return {...rest,...M.page(rows,a.index,a.size)};}
case "reset":sources=[];evidence.clear();revision++;return summary();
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
