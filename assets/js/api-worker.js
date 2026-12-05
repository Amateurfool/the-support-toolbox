"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
if(!node)importScripts("api-model.js","api-request.js");
const m=node?require("./api-model.js"):root.toolboxApiModel;
const r=node?require("./api-request.js"):root.toolboxApiRequest;
const {limits,fail,fields,bytes,parseJSON,decode}=m;
function makeSession(){
 let generation=null,revision=0,next=1,sources=new Map(),total=0,lastRequest=0,busy=false;
 const summary=()=>({sources:[...sources.values()].map(({id,bytes,kind,origin,profile})=>({id,bytes,kind,origin,profile})),totalBytes:total});
 function envelope(message){
  fields(message,["v","generation","requestId","expectedRevision","op","args"]);
  if(message.v!==1||!Number.isSafeInteger(message.generation)||message.generation<1||!Number.isSafeInteger(message.requestId)||message.requestId<1||!Number.isSafeInteger(message.expectedRevision)||message.expectedRevision<0||typeof message.op!=="string")fail("INVALID_ENVELOPE");
  if(generation===null){if(message.op!=="init"||message.expectedRevision!==0)fail("INIT_REQUIRED")}
  else if(message.generation!==generation||message.expectedRevision!==revision||message.requestId<=lastRequest||message.op==="init")fail("STALE_OR_DUPLICATE_REQUEST");
 }
 async function dispatch(message){
  const reply=(type,payload)=>({v:1,generation:message?.generation,requestId:message?.requestId,revision,type,payload});
  if(busy)return reply("error",{code:"WORKER_BUSY"});
  busy=true;
  try{
   envelope(message);const a=message.args;
   if(message.op==="init"){fields(a,[]);generation=message.generation;lastRequest=message.requestId;return reply("result",summary())}
   lastRequest=message.requestId;
   let payload;
   switch(message.op){
    case "status":fields(a,[]);payload=summary();break;
    case "request":payload=r.request(a);break;
    case "headers":fields(a,["pairs"]);payload=r.headers(a.pairs);break;
    case "query":fields(a,["pairs","mode"]);payload=r.query(a.pairs,a.mode);break;
    case "authentication":fields(a,["mode"]);payload=r.authentication(a.mode);break;
    case "import":{
     fields(a,["text","blob","origin","kind"]);
     if(a.kind!=="json"||!["imported","manual","synthetic"].includes(a.origin)||sources.size>=limits.sources)fail("UNSUPPORTED_OR_SOURCE_LIMIT");
     const hasText=m.own(a,"text"),hasBlob=m.own(a,"blob");if(hasText===hasBlob)fail("SELECT_ONE_SOURCE");
     let text,n;
     if(hasText){text=a.text;n=bytes(text,limits.documentBytes)}
     else{if(!(a.blob instanceof Blob)||a.blob.size>limits.documentBytes)fail("BLOB_LIMIT");n=a.blob.size;if(total+n>limits.totalBytes)fail("TOTAL_LIMIT");text=decode(new Uint8Array(await a.blob.arrayBuffer()))}
     if(total+n>limits.totalBytes)fail("TOTAL_LIMIT");
     const data=parseJSON(text),id="api-"+next;
     sources.set(id,{id,kind:"json",origin:a.origin,profile:"json-lexical-v1",bytes:n,data});next++;total+=n;revision++;
     payload=summary();break;
    }
    case "remove":{
     fields(a,["id"]);const source=sources.get(a.id);if(!source)fail("UNKNOWN_SOURCE");sources.delete(a.id);total-=source.bytes;revision++;payload=summary();break;
    }
    case "reset":fields(a,[]);sources.clear();total=0;revision++;payload=summary();break;
    default:fail("UNSUPPORTED_OPERATION");
   }
   return reply("result",payload);
  }catch(e){return reply("error",{code:typeof e?.code==="string"?e.code:"OPERATION_FAILED"})}finally{busy=false}
 }
 return Object.freeze({dispatch});
}
if(node)module.exports={makeSession};
else{const session=makeSession();root.onmessage=async e=>{const result=await session.dispatch(e.data);root.postMessage(result)}}
})(typeof self!=="undefined"?self:globalThis);
