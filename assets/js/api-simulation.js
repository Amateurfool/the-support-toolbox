"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel,r=node?require("./api-request.js"):root.toolboxApiRequest;
const {fail,fields,scalarText,parseJSON,stringify,bytes,limits}=m;
function check(n){if(n.kind==="object")for(const k of Object.keys(n.value)){if(r.secret(k))fail("POTENTIAL_SECRET_FIELD");check(n.value[k])}else if(n.kind==="array")for(const v of n.value)check(v)}
function label(v,max=128){scalarText(v,max);if(!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(v)||r.secret(v))fail("UNSUPPORTED_SYNTHETIC_LABEL");return v}
function time(v){if(typeof v!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(v))fail("EXPLICIT_UTC_REQUIRED");const n=Date.parse(v);if(!Number.isFinite(n)||new Date(n).toISOString()!==v.slice(0,-1)+".000Z")fail("INVALID_TIMESTAMP");return v}
function webhook(input){
 fields(input,["eventType","id","timestamp","payload"]);
 const type=label(input.eventType),id=label(input.id),timestamp=time(input.timestamp),p=parseJSON(input.payload,{maxBytes:limits.bodyBytes});
 if(p.kind!=="object")fail("WEBHOOK_OBJECT_REQUIRED");check(p);
 const output='{"id":'+JSON.stringify(id)+',"type":'+JSON.stringify(type)+',"timestamp":'+JSON.stringify(timestamp)+',"data":'+stringify(p)+'}';
 bytes(output,limits.bodyBytes);
 return {origin:"synthetic",output,limitations:["Fictional local payload; no signing, delivery or recipient verification. Use no live identifiers or credentials."]};
}
function mock(input){
 fields(input,["status","seed","count"]);const {status,seed,count}=input;
 if(!Number.isInteger(status)||status<100||status>599||!Number.isInteger(seed)||seed<0||seed>999999||!Number.isInteger(count)||count<0||count>100)fail("MOCK_INPUT_LIMIT");
 let bodyKind="json",bodyText="",headers=[["Content-Type","application/json"]];
 if(status<200||[204,205,304].includes(status)){bodyKind="none";headers=[]}
 else if(status>=400){
  bodyText=JSON.stringify({type:"about:blank",title:"Synthetic example error",status,code:"EXAMPLE_"+status,detail:"Fictional response; no server contacted."});
  headers=[["Content-Type","application/problem+json"]];if(status===429||status===503)headers.push(["Retry-After","60"]);
 }else bodyText=JSON.stringify({synthetic:true,items:Array.from({length:count},(_,i)=>({id:"example-"+seed+"-"+(i+1),name:"Fictional item "+(i+1)})),total:count});
 bytes(bodyText,limits.bodyBytes);
 return {status,headers,bodyKind,bodyText,origin:"synthetic",limitations:["Deterministic fictional fixture, not a mock server or actual HTTP response."]};
}
function simulate(input){
 fields(input,["events"]);
 if(!Array.isArray(input.events)||input.events.length<1||input.events.length>100)fail("EVENT_LIMIT");
 const seen=new Map(),rows=[];let previous=null;
 for(let i=0;i<input.events.length;i++){
  const e=fields(input.events[i],["id","eventType","timestamp","outcome"]),id=label(e.id),eventType=label(e.eventType),stamp=time(e.timestamp);
  if(!["success","failure","not-attempted"].includes(e.outcome))fail("UNSUPPORTED_SIMULATED_OUTCOME");
  const count=(seen.get(id)||0)+1;seen.set(id,count);
  rows.push({ordinal:i+1,id,eventType,timestamp:stamp,declaredOutcome:e.outcome,repeatedId:count>1,outOfOrderTimestamp:previous!==null&&stamp<previous});
  previous=stamp;
 }
 return {origin:"synthetic",rows,summary:{events:rows.length,repeatedIds:rows.filter(x=>x.repeatedId).length,outOfOrder:rows.filter(x=>x.outOfOrderTimestamp).length,declaredFailures:rows.filter(x=>x.declaredOutcome==="failure").length},limitations:["Local fictional sequence only; outcomes supplied by user, no delivery, timer, receiver or ordering guarantee."]};
}
const api=Object.freeze({webhook,mock,simulate});
if(node)module.exports=api;else root.toolboxApiSimulation=api;
})(typeof self!=="undefined"?self:globalThis);
