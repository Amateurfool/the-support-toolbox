"use strict";
if(typeof module==="undefined")importScripts("log-model.js","log-regex-runner.js","log-specialist.js","log-parser.js","log-analysis.js","log-correlation.js","log-evidence.js");
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel,P=typeof module!=="undefined"?require("./log-parser.js"):root.toolboxLogParser,L=M.LIMIT,A=typeof module!=="undefined"?require("./log-analysis.js"):root.toolboxLogAnalysis,C=typeof module!=="undefined"?require("./log-correlation.js"):root.toolboxLogCorrelation,S=typeof module!=="undefined"?require("./log-specialist.js"):root.toolboxLogSpecialist,E=typeof module!=="undefined"?require("./log-evidence.js"):root.toolboxLogEvidence;
function createSession(){
 let generation=null,revision=0,nextId=1,busy=null;const sources=new Map();let evidence=E.create();
 const summary=()=>({sources:[...sources.values()].map(s=>({id:s.id,label:s.id,kind:s.kind,bytes:s.bytes,profile:s.opts.profile,encoding:s.opts.encoding,parseRevision:s.parseRevision,clockMs:s.clockMs,counts:s.counts})),bytes:[...sources.values()].reduce((n,s)=>n+s.bytes,0),events:[...sources.values()].reduce((n,s)=>n+s.events.length,0),limits:L});
 const validToken=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
 const errorCode=e=>typeof e?.code==="string"&&e.message===e.code&&/^[A-Z_]{1,64}$/.test(e.code)?e.code:"PROCESSING_FAILED";
 const timeOf=(s,e)=>e.time.epochMs===null?null:e.time.epochMs+s.clockMs;
 async function handle(msg,emit=()=>{}){
  const r={v:1,generation:typeof msg?.generation==="string"?msg.generation.slice(0,80):null,requestId:typeof msg?.requestId==="string"?msg.requestId.slice(0,80):null};
  const reply=(type,payload)=>({...r,revision,type,payload});
  try{
   if(!msg||msg.v!==1||!validToken(msg.generation)||!validToken(msg.requestId)||!Number.isSafeInteger(msg.expectedRevision)||!msg.args||typeof msg.args!=="object"||Array.isArray(msg.args))M.fail("INVALID_ENVELOPE");
   const a=msg.args,op=msg.op;
   if(op==="init"){if(generation!==null||msg.expectedRevision!==0)M.fail("INVALID_INIT");generation=msg.generation;return reply("result",summary())}
   if(generation===null||msg.generation!==generation)M.fail("STALE_GENERATION");
   if(msg.expectedRevision!==revision)M.fail("STALE_REVISION");
   if(op==="cancel"){if(busy&&a.requestId===busy.id){busy.cancel=true;return reply("result",{cancelRequested:true})}return reply("result",{cancelRequested:false})}
   if(busy)M.fail("BUSY");
   if(op==="status")return reply("result",summary());
   if(op==="reset"){sources.clear();evidence=E.create();revision++;return reply("result",summary())}
   if(op==="remove"){if(!sources.delete(a.sourceId))M.fail("UNKNOWN_SOURCE");revision++;return reply("result",summary())}
   if(op==="setClock"){
    const s=sources.get(a.sourceId);if(!s)M.fail("UNKNOWN_SOURCE");
    if(!Number.isSafeInteger(a.clockMs)||Math.abs(a.clockMs)>86400000)M.fail("INVALID_CLOCK_CORRECTION");
    if(s.events.some(e=>e.time.epochMs!==null&&Math.abs(e.time.epochMs+a.clockMs)>8640000000000000))M.fail("CLOCK_RANGE");
    s.clockMs=a.clockMs;revision++;return reply("result",summary());
   }
   if(op==="reparse"){
    const s=sources.get(a.sourceId);if(!s)M.fail("UNKNOWN_SOURCE");
    if(a.confirmed!==true)M.fail("REPARSE_CONFIRMATION_REQUIRED");
    const opts=M.options(a.options);if(opts.encoding!==s.opts.encoding)M.fail("REIMPORT_FOR_ENCODING");
    if(["json-array","windows-xml"].includes(opts.profile)&&s.bytes>L.document)M.fail("DOCUMENT_LIMIT");
    const staged={id:s.id,kind:s.kind,parseRevision:s.parseRevision+1};
    busy={id:msg.requestId,cancel:false};let result;
    try{result=await P.parse(s.raw,staged,opts,()=>busy.cancel,L.events-summary().events+s.events.length);if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
    if(result.events.some(e=>e.time.epochMs!==null&&Math.abs(e.time.epochMs+s.clockMs)>8640000000000000))M.fail("CLOCK_RANGE");
    sources.set(s.id,{...s,...staged,opts,...result});revision++;return reply("result",summary());
   }
   if(op==="inspect"){
    const opts=M.options({profile:"plain",encoding:a.encoding??"utf-8"});let blob=a.blob;
    if(a.text!==undefined){if(blob!==undefined)M.fail("INVALID_SOURCE");M.text(a.text,L.file);if(opts.encoding!=="utf-8")M.fail("PASTE_UTF8_ONLY");blob=new Blob([a.text])}
    busy={id:msg.requestId,cancel:false};let result;
    try{result=await P.inspect(blob,opts.encoding,()=>busy.cancel);if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
    return reply("result",result);
   }
   if(op==="bookmark"||op==="evidence"){const action=op==="bookmark"?{action:"bookmark",eventId:a.eventId}:a;const result=evidence.action(action,sources);if(action.action!=="view")revision++;return reply("result",result)}
   if(op==="prepareExport"){if(a.kind==="snapshot")return reply("result",evidence.snapshot(sources));if(a.kind==="redaction")return reply("result",E.redact(a.text,a.options));M.fail("UNSUPPORTED_EXPORT")}
   if(op==="restore"){if(a.confirmed!==true)M.fail("RESTORE_CONFIRMATION_REQUIRED");evidence.restore(a.text);revision++;return reply("result",evidence.view(sources))}
   if(op==="generate"){return reply("result",E.generate(a.options))}
   if(op==="analyse"){
    busy={id:msg.requestId,cancel:false};let result;
    try{result=await (C.modes.includes(a.mode)?C:S.modes.includes(a.mode)?S:A).analyse(sources,a.mode,a.options??{},()=>busy.cancel,(done,total)=>emit(reply("progress",{phase:"analyse",done,total})));if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
    if(new TextEncoder().encode(JSON.stringify(result)).length>L.reply)M.fail("ANALYSIS_REPLY_LIMIT");
    return reply("result",result);
   }
   if(op==="regexPreview"){
    const opts=M.options({...a.options,profile:"regex",encoding:"utf-8"});M.text(a.text,50000);
    busy={id:msg.requestId,cancel:false};let result;
    try{result=await P.parse(a.text,{id:"Preview",parseRevision:1,kind:"synthetic"},opts,()=>busy.cancel,2000);if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
    const rows=[];let bytes=0;for(const e of result.events){const n=new TextEncoder().encode(JSON.stringify(e)).length+1;if(rows.length>=50||bytes+n>196608)break;rows.push(e);bytes+=n}
    return reply("result",{counts:result.counts,total:result.events.length,rows,previewLimited:rows.length<result.events.length,requiresConfirmation:true});
   }
   if(op==="page"){
    const size=a.size??L.page,start=a.start??0,query=a.query??"";
    if(!Number.isSafeInteger(size)||size<1||size>L.page||!Number.isSafeInteger(start)||start<0||start>L.events||typeof query!=="string"||query.length>512)M.fail("INVALID_PAGE");
    if(a.severity!==undefined&&!M.levels.includes(a.severity))M.fail("INVALID_SEVERITY");if(a.component!==undefined)M.text(a.component,L.field);
    if(a.sourceId!==undefined&&!sources.has(a.sourceId))M.fail("UNKNOWN_SOURCE");
    const sort=a.sort??"source",timeMode=a.timeMode??"all";if(!["source","time-asc","time-desc"].includes(sort)||!["all","known","unknown"].includes(timeMode))M.fail("INVALID_FILTER");
    for(const k of ["fromMs","toMs"])if(a[k]!==undefined&&(!Number.isSafeInteger(a[k])||Math.abs(a[k])>8640000000000000))M.fail("INVALID_FILTER");
    if(a.fromMs!==undefined&&a.toMs!==undefined&&a.fromMs>a.toMs)M.fail("INVALID_FILTER");
    const q=query.toLowerCase(),matches=[];let used=0,rows=[],next=null;
    for(const s of sources.values()){if(a.sourceId!==undefined&&s.id!==a.sourceId)continue;for(const e of s.events){const t=timeOf(s,e);if(a.severity!==undefined&&e.severity.normalised!==a.severity)continue;if(a.component!==undefined&&e.component!==a.component)continue;if(timeMode==="known"&&t===null||timeMode==="unknown"&&t!==null)continue;if(a.fromMs!==undefined&&(t===null||t<a.fromMs)||a.toMs!==undefined&&(t===null||t>a.toMs))continue;if(q&&!s.raw.slice(e.rawStart,e.rawEnd).toLowerCase().includes(q))continue;matches.push({s,e,t})}}
    if(sort!=="source"){const sign=sort==="time-asc"?1:-1;matches.sort((x,y)=>x.t===null?(y.t===null?0:1):y.t===null?-1:sign*(x.t-y.t||x.e.time.subMsNs-y.e.time.subMsNs))}
    for(let i=start;i<matches.length;i++){const {s,e,t}=matches[i],item={id:e.id,sourceId:e.sourceId,time:e.time,correctedEpochMs:t,clockMs:s.clockMs,severity:e.severity,parseStatus:e.parseStatus,message:e.message,component:e.component,code:e.code,issues:e.issues,startLine:e.startLine,endLine:e.endLine};const bytes=new TextEncoder().encode(JSON.stringify(item)).length+1;if(rows.length>=size||used+bytes>L.reply-2048){next=i;break}rows.push(item);used+=bytes}
    return reply("result",{rows,count:matches.length,next});
   }
   if(op==="detail"){if(typeof a.eventId!=="string"||a.eventId.length>80)M.fail("INVALID_EVENT");const s=sources.get(a.eventId.split(":")[0]),e=s?.events.find(x=>x.id===a.eventId);if(!e)M.fail("UNKNOWN_EVENT");const raw=s.raw.slice(e.rawStart,e.rawEnd),offset=a.offset??0;if(!Number.isSafeInteger(offset)||offset<0||offset>raw.length)M.fail("INVALID_OFFSET");let end=Math.min(raw.length,offset+65536);if(end<raw.length&&/[\uD800-\uDBFF]/.test(raw[end-1]))end--;return reply("result",{event:e,correctedEpochMs:timeOf(s,e),clockMs:s.clockMs,raw:raw.slice(offset,end),nextOffset:end<raw.length?end:null,rawLength:raw.length})}
   if(op!=="import")M.fail("UNSUPPORTED_OPERATION");
   if(sources.size>=L.sources)M.fail("SOURCE_LIMIT");const opts=M.options(a.options);if(opts.profile==="regex"&&a.confirmed!==true)M.fail("REGEX_CONFIRMATION_REQUIRED");
   let blob=a.blob;if(a.text!==undefined){if(blob!==undefined)M.fail("INVALID_SOURCE");M.text(a.text,L.file);if(opts.encoding!=="utf-8")M.fail("PASTE_UTF8_ONLY");blob=new Blob([a.text])}
   if(!(blob instanceof Blob)||blob.size>L.file)M.fail("FILE_LIMIT");
   const current=summary();if(current.bytes+blob.size>L.total)M.fail("TOTAL_LIMIT");
   const kind=a.kind??"imported";if(!["imported","synthetic"].includes(kind))M.fail("INVALID_KIND");
   const source={id:"S"+nextId,parseRevision:1,kind,bytes:blob.size,opts,clockMs:0};
   busy={id:msg.requestId,cancel:false};let result;
   try{result=await P.read(blob,source,opts,()=>busy.cancel,(done,total)=>emit(reply("progress",{phase:"decode",done,total})),L.events-current.events);if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
   sources.set(source.id,{...source,...result});nextId++;revision++;return reply("result",summary());
  }catch(e){return reply("error",{code:errorCode(e)})}
 }
 return Object.freeze({handle});
}
if(typeof module!=="undefined")module.exports={createSession};else{const session=createSession();root.onmessage=async e=>{const result=await session.handle(e.data,p=>root.postMessage(p));root.postMessage(result)}}
})(globalThis);
