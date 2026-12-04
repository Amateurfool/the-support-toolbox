"use strict";
if(typeof module==="undefined")importScripts("log-model.js","log-parser.js");
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel,P=typeof module!=="undefined"?require("./log-parser.js"):root.toolboxLogParser,L=M.LIMIT;
function createSession(){
 let generation=null,revision=0,nextId=1,busy=null;const sources=new Map();
 const summary=()=>({sources:[...sources.values()].map(s=>({id:s.id,label:s.id,kind:s.kind,bytes:s.bytes,profile:s.opts.profile,encoding:s.opts.encoding,parseRevision:s.parseRevision,counts:s.counts})),bytes:[...sources.values()].reduce((n,s)=>n+s.bytes,0),events:[...sources.values()].reduce((n,s)=>n+s.events.length,0),limits:L});
 const validToken=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
 const errorCode=e=>typeof e?.code==="string"&&/^[A-Z_]{1,64}$/.test(e.code)?e.code:"PROCESSING_FAILED";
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
   if(op==="reset"){sources.clear();revision++;return reply("result",summary())}
   if(op==="remove"){if(!sources.delete(a.sourceId))M.fail("UNKNOWN_SOURCE");revision++;return reply("result",summary())}
   if(op==="page"){
    const size=a.size??L.page,start=a.start??0,query=a.query??"";
    if(!Number.isSafeInteger(size)||size<1||size>L.page||!Number.isSafeInteger(start)||start<0||start>L.events||typeof query!=="string"||query.length>512)M.fail("INVALID_PAGE");
    if(a.severity!==undefined&&!M.levels.includes(a.severity))M.fail("INVALID_SEVERITY");
    if(a.sourceId!==undefined&&!sources.has(a.sourceId))M.fail("UNKNOWN_SOURCE");
    let count=0,used=0,rows=[],next=null,closed=false;const q=query.toLowerCase();
    for(const s of sources.values()){if(a.sourceId!==undefined&&s.id!==a.sourceId)continue;for(const e of s.events){if(a.severity!==undefined&&e.severity.normalised!==a.severity)continue;if(q&&!s.raw.slice(e.rawStart,e.rawEnd).toLowerCase().includes(q))continue;const index=count++;if(index<start||closed)continue;const item={id:e.id,sourceId:e.sourceId,time:e.time,severity:e.severity,parseStatus:e.parseStatus,message:e.message,issues:e.issues,startLine:e.startLine,endLine:e.endLine};const bytes=new TextEncoder().encode(JSON.stringify(item)).length+1;if(rows.length>=size||used+bytes>L.reply-2048){next=index;closed=true;continue}rows.push(item);used+=bytes}}
    return reply("result",{rows,count,next});
   }
   if(op==="detail"){if(typeof a.eventId!=="string"||a.eventId.length>80)M.fail("INVALID_EVENT");const s=sources.get(a.eventId.split(":")[0]),e=s?.events.find(x=>x.id===a.eventId);if(!e)M.fail("UNKNOWN_EVENT");return reply("result",{event:e,raw:s.raw.slice(e.rawStart,e.rawEnd)})}
   if(op!=="import")M.fail("UNSUPPORTED_OPERATION");
   if(sources.size>=L.sources)M.fail("SOURCE_LIMIT");const opts=M.options(a.options);
   let blob=a.blob;if(a.text!==undefined){if(blob!==undefined)M.fail("INVALID_SOURCE");M.text(a.text,L.file);if(opts.encoding!=="utf-8")M.fail("PASTE_UTF8_ONLY");blob=new Blob([a.text])}
   if(!(blob instanceof Blob)||blob.size>L.file)M.fail("FILE_LIMIT");
   const current=summary();if(current.bytes+blob.size>L.total)M.fail("TOTAL_LIMIT");
   const kind=a.kind??"imported";if(!["imported","synthetic"].includes(kind))M.fail("INVALID_KIND");
   const source={id:"S"+nextId,parseRevision:1,kind,bytes:blob.size,opts};
   busy={id:msg.requestId,cancel:false};let result;
   try{result=await P.read(blob,source,opts,()=>busy.cancel,(done,total)=>emit(reply("progress",{phase:"decode",done,total})),L.events-current.events);if(busy.cancel)M.fail("CANCELLED")}finally{busy=null}
   sources.set(source.id,{...source,...result});nextId++;revision++;return reply("result",summary());
  }catch(e){return reply("error",{code:errorCode(e)})}
 }
 return Object.freeze({handle});
}
if(typeof module!=="undefined")module.exports={createSession};else{const session=createSession();root.onmessage=async e=>{const result=await session.handle(e.data,p=>root.postMessage(p));root.postMessage(result)}}
})(globalThis);
