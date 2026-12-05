"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
if(!node)importScripts("api-model.js","api-request.js","api-xml.js","api-commands.js","api-response.js","api-schema.js","api-contract.js","api-reference.js","api-simulation.js","api-investigation.js");
const m=node?require("./api-model.js"):root.toolboxApiModel;
const r=node?require("./api-request.js"):root.toolboxApiRequest;
const x=node?require("./api-xml.js"):root.toolboxApiXML;
const c=node?require("./api-commands.js"):root.toolboxApiCommands;
const h=node?require("./api-response.js"):root.toolboxApiResponse;
const s=node?require("./api-schema.js"):root.toolboxApiSchema;
const o=node?require("./api-contract.js"):root.toolboxApiContract;
const f=node?require("./api-reference.js"):root.toolboxApiReference;
const y=node?require("./api-simulation.js"):root.toolboxApiSimulation;
const i=node?require("./api-investigation.js"):root.toolboxApiInvestigation;
const {limits,fail,fields,bytes,parseJSON,decode}=m;
function makeSession(){
 let generation=null,revision=0,next=1,sources=new Map(),total=0,lastRequest=0,busy=false,restoredSources=[];
 const investigation=i.manager();
 const active=()=>[...sources.values()].map(({id,bytes,kind,origin,profile})=>({id,bytes,kind,origin,profile}));
 const summary=()=>({sources:active(),restoredSources:restoredSources.map(v=>({...v})),totalBytes:total,noteCount:investigation.list(active()).length});
 function envelope(message){
  fields(message,["v","generation","requestId","expectedRevision","op","args"]);
  if(message.v!==1||!Number.isSafeInteger(message.generation)||message.generation<1||!Number.isSafeInteger(message.requestId)||message.requestId<1||!Number.isSafeInteger(message.expectedRevision)||message.expectedRevision<0||typeof message.op!=="string")fail("INVALID_ENVELOPE");
  if(generation===null){if(message.op!=="init"||message.expectedRevision!==0)fail("INIT_REQUIRED")}
  else if(message.generation!==generation||message.expectedRevision!==revision||message.requestId<=lastRequest||message.op==="init")fail("STALE_OR_DUPLICATE_REQUEST");
 }
 function text(value){
  if(typeof value==="string")return value;
  fields(value,["sourceId"]);const src=sources.get(value.sourceId);if(!src)fail("UNKNOWN_OR_UNRESOLVED_SOURCE");return src.text;
 }
 function materialize(a,keys,textKeys){
  fields(a,keys);const out={};
  for(const k of keys)if(m.own(a,k))out[k]=textKeys.includes(k)?text(a[k]):a[k];
  return out;
 }
 function config(value){if(typeof value!=="string")return value;parseJSON(value,{maxBytes:65536,maxNodes:2000});try{return JSON.parse(value.replace(/^\ufeff/,""))}catch{fail("INVALID_CONFIG")}}
 const requestArgs=a=>materialize(a,["method","url","queryPairs","headerPairs","bodyKind","bodyText","authPlaceholder"],["bodyText"]);
 const responseArgs=a=>materialize(a,["status","headers","bodyKind","bodyText","origin","reportedTiming"],["bodyText"]);
 async function dispatch(message){
  const reply=(type,payload)=>({v:1,generation:message?.generation,requestId:message?.requestId,revision,type,payload});
  if(busy)return reply("error",{code:"WORKER_BUSY"});
  busy=true;
  try{
   envelope(message);const a=message.args;
   if(message.op==="init"){fields(a,[]);generation=message.generation;lastRequest=message.requestId;return reply("result",summary())}
   lastRequest=message.requestId;let payload;
   switch(message.op){
    case "status":fields(a,[]);payload=summary();break;
    case "request":payload=r.request(requestArgs(a));break;
    case "headers":fields(a,["pairs"]);payload=r.headers(a.pairs);break;
    case "query":fields(a,["pairs","mode"]);payload=r.query(a.pairs,a.mode);break;
    case "authentication":fields(a,["mode"]);payload=r.authentication(a.mode);break;
    case "command":fields(a,["request","profile"]);payload=c.command(requestArgs(a.request),a.profile);break;
    case "soap":payload=c.soap(a);break;
    case "response":fields(a,["response","reveal"]);payload=h.view(responseArgs(a.response),a.reveal);break;
    case "compare-response":fields(a,["a","b"]);payload=h.compare(responseArgs(a.a),responseArgs(a.b));break;
    case "error-response":payload=h.errorInspector(responseArgs(a));break;
    case "pagination":payload=h.pagination(a);break;
    case "retry":payload=h.retry(a);break;
    case "content-type":payload=h.contentType(materialize(a,["value","bodyKind","bodyText"],["bodyText"]));break;
    case "json-schema":fields(a,["schema","instance"]);payload=s.validateJSON(text(a.schema),text(a.instance));break;
    case "xsd":fields(a,["schema","instance"]);payload=x.checkXSD(text(a.schema),text(a.instance));break;
    case "openapi":payload=o.catalogue(materialize(a,["text","offset","pageSize"],["text"]));break;
    case "contract":payload=o.compare(materialize(a,["a","b"],["a","b"]));break;
    case "mapping":{const z=materialize(a,["source","mappings"],["source"]);z.mappings=config(z.mappings);payload=o.mapping(z);break}
    case "http-status":fields(a,["code"]);payload=f.httpStatus(a.code);break;
    case "auth-reference":fields(a,["id"]);payload=f.authenticationReference(a.id);break;
    case "directory":fields(a,[]);payload=f.toolsDirectory();break;
    case "webhook":payload=y.webhook(materialize(a,["eventType","id","timestamp","payload"],["payload"]));break;
    case "mock":payload=y.mock(a);break;
    case "simulate":fields(a,["events"]);payload=y.simulate({events:config(a.events)});break;
    case "workflow":fields(a,["id"]);payload=i.workflow(a.id);break;
    case "scenario-list":fields(a,[]);payload=i.scenarioList();break;
    case "notes":fields(a,[]);payload=investigation.list(active());break;
    case "note-add":payload=investigation.add(a,active());revision++;break;
    case "note-update":payload=investigation.update(a,active());revision++;break;
    case "note-remove":fields(a,["id"]);payload=investigation.remove(a.id,active());revision++;break;
    case "prepare-report":fields(a,["selected"]);payload=investigation.prepare(active(),a.selected);break;
    case "restore":{
     fields(a,["text","blob"]);if(m.own(a,"text")===m.own(a,"blob"))fail("SELECT_ONE_SNAPSHOT");
     let snapshotText=a.text;if(m.own(a,"blob")){if(!(a.blob instanceof Blob)||a.blob.size>limits.reportBytes)fail("SNAPSHOT_LIMIT");snapshotText=decode(new Uint8Array(await a.blob.arrayBuffer()),limits.reportBytes)}
     const restored=investigation.restore(snapshotText,active());restoredSources=restored.restoredSources;
     next=Math.max(next,investigation.restoredMax()+1);revision++;payload={...restored,summary:summary()};break;
    }
    case "import":{
     fields(a,["text","blob","origin","kind"]);
     if(!["json","xml","openapi","manual"].includes(a.kind)||!["imported","manual","synthetic"].includes(a.origin)||sources.size+restoredSources.length>=limits.sources||next>999999999)fail("UNSUPPORTED_OR_SOURCE_LIMIT");
     const hasText=m.own(a,"text"),hasBlob=m.own(a,"blob");if(hasText===hasBlob)fail("SELECT_ONE_SOURCE");
     const max=a.kind==="manual"?limits.sourceBytes:limits.documentBytes;
     let sourceText,n;
     if(hasText){sourceText=a.text;n=bytes(sourceText,max)}
     else{if(!(a.blob instanceof Blob)||a.blob.size>max)fail("BLOB_LIMIT");n=a.blob.size;if(total+investigation.restoredBytes()+n>limits.totalBytes)fail("TOTAL_LIMIT");sourceText=decode(new Uint8Array(await a.blob.arrayBuffer()),max)}
     if(total+investigation.restoredBytes()+n>limits.totalBytes)fail("TOTAL_LIMIT");
     if(a.kind==="json"||a.kind==="openapi")parseJSON(sourceText);
     else if(a.kind==="xml")x.parseXML(sourceText);
     const profile={json:"json-lexical-v1",xml:"xml-inert-v1",openapi:"openapi-json-text-v1",manual:"utf8-text-v1"}[a.kind],id="api-"+next;
     sources.set(id,{id,kind:a.kind,origin:a.origin,profile,bytes:n,text:sourceText});next++;total+=n;revision++;
     payload=summary();break;
    }
    case "remove":{
     fields(a,["id"]);const source=sources.get(a.id);if(!source)fail("UNKNOWN_SOURCE");sources.delete(a.id);total-=source.bytes;revision++;payload=summary();break;
    }
    case "reset":fields(a,[]);sources.clear();total=0;restoredSources=[];investigation.clear();revision++;payload=summary();break;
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
