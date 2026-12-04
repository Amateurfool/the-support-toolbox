"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel;
const classes=["Observed","Imported","Synthetic","Inferred","Unverified"],topics=["Timeline","Error","Pattern","Performance","Correlation","Trace","Comparison","Other"],states=["Open","Supporting evidence noted","Contrary evidence noted","Inconclusive"];
const MAX_EXPORT=1048576,encoder=new TextEncoder();
const bounded=(s,max)=>M.text(s,max),enumValue=(v,values)=>{if(!values.includes(v))M.fail("INVALID_EVIDENCE");return v};
function redact(input,o={}){
 bounded(input,100000);const enabled=o.patterns??["email","uk-phone","ipv4","secret"];
 if(!Array.isArray(enabled)||new Set(enabled).size!==enabled.length||enabled.some(x=>!["email","uk-phone","ipv4","secret","bearer","jwt","guid"].includes(x)))M.fail("INVALID_REDACTION");
 const literals=o.literals??[];if(!Array.isArray(literals)||literals.length>30||literals.some(s=>typeof s!=="string"||!s.length||s.length>200))M.fail("INVALID_LITERALS");
 let text=input,counts=Object.create(null);const apply=(key,re,replace)=>{let n=0;text=text.replace(re,(...a)=>{n++;return typeof replace==="function"?replace(...a):replace});counts[key]=n;if(text.length>MAX_EXPORT)M.fail("REDACTION_OUTPUT_LIMIT")};
 const sorted=[...new Set(literals)].sort((a,b)=>b.length-a.length);
 for(let i=0;i<sorted.length;i++){const s=sorted[i];let n=0;text=text.split(s).map((part,j)=>{if(j)n++;return part}).join("[REDACTED]");counts["literal"+(i+1)]=n;if(text.length>MAX_EXPORT)M.fail("REDACTION_OUTPUT_LIMIT")}
 if(enabled.includes("secret"))apply("secret",/\b(password|passwd|pwd|api[_-]?key|client[_-]?secret|access[_-]?token|refresh[_-]?token|authorization)(["']?\s*[:=]\s*)(?:"[^"\r\n]*"|'[^'\r\n]*'|(?:Bearer\s+)?[^\s,;&}\]]+)/gi,(_m,k,sep)=>k+sep+"[REDACTED]");
 if(enabled.includes("bearer"))apply("bearer",/\bBearer[ \t]+[A-Za-z0-9._~+\/=-]+/gi,"Bearer [REDACTED]");
 if(enabled.includes("jwt"))apply("jwt",/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,"[JWT]");
 if(enabled.includes("email"))apply("email",/\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,63}\b/g,"[EMAIL]");
 if(enabled.includes("uk-phone"))apply("uk-phone",/(?<![\w\d])(?:\+44\s?\(?(?:0\)?\s?)?|0)[127](?:[\s()-]*\d){8,10}(?!\d)/g,"[PHONE]");
 if(enabled.includes("ipv4"))apply("ipv4",/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,m=>m.split(".").every(x=>+x<=255)?"[IPV4]":m);
 if(enabled.includes("guid"))apply("guid",/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,"[GUID]");
 if(encoder.encode(text).length>MAX_EXPORT)M.fail("REDACTION_OUTPUT_LIMIT");
 return {text,counts,patterns:enabled,requiresReview:true,caveat:"Selected patterns only; secrets, identifiers and personal information may remain. Review exact output before sharing."}
}
function generate(o={}){
 const seed=o.seed??1,n=o.count??30,scenario=o.scenario??"timeout";
 if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295||!Number.isSafeInteger(n)||n<3||n>1000||!["timeout","exception","distributed"].includes(scenario))M.fail("INVALID_SYNTHETIC_OPTIONS");
 let x=seed>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x};
 const records=[[],[],[]],base=Date.UTC(2026,0,1,12);
 for(let i=0;i<n;i++){const service=i%3,k=Math.floor(i/3),id="SYN-"+String(k).padStart(5,"0"),fail=k%5===0,level=fail&&service===1?"ERROR":"INFO",ms=base+k*1000+service*50+(scenario==="distributed"&&service===2?2000:0),message=service===0?"request-start":service===2?"request-end":fail?(scenario==="exception"?"ExampleException: synthetic failure\n at Example.Run() in example.cs:line 1":"synthetic timeout"):"synthetic operation";
 records[service].push(JSON.stringify({synthetic:true,timestamp:new Date(ms).toISOString(),severity:level,component:["fictional-app","fictional-db","fictional-web"][service],request:id,duration:service===1?(fail?30000:10+rand()%150):null,message}))}
 const options={profile:"jsonl",mapping:{timestamp:"timestamp",severity:"severity",component:"component",request:"request",duration:"duration",message:"message"},durationUnit:"ms"};
 return {synthetic:true,seed,scenario,count:n,sources:records.map((rows,i)=>({label:"Synthetic "+(i+1),text:rows.join("\n"),options})),caveat:"Fictional training evidence. Not a real incident."};
}
function create(){
 let bookmarks=[],items=[],hypotheses=[],next=1,privateNote="";
 const resolve=(sources,id)=>{if(typeof id!=="string"||!/^S\d+:\d+:\d+$/.test(id))return null;const s=sources.get(id.split(":")[0]);return s?.events.find(e=>e.id===id)||null};
 const view=sources=>({bookmarks:bookmarks.map(eventId=>({eventId,resolved:!!resolve(sources,eventId)})),items:items.map(x=>({...x,resolved:x.eventId?!!resolve(sources,x.eventId):null})),hypotheses:hypotheses.map(x=>({...x})),privateNote});
 function action(a,sources){
  if(!a||typeof a!=="object")M.fail("INVALID_EVIDENCE");
  if(a.action==="bookmark"){if(!resolve(sources,a.eventId))M.fail("UNKNOWN_EVENT");if(!bookmarks.includes(a.eventId)){if(bookmarks.length>=500)M.fail("BOOKMARK_LIMIT");bookmarks.push(a.eventId)}}
  else if(a.action==="unbookmark"){bookmarks=bookmarks.filter(x=>x!==a.eventId)}
  else if(a.action==="add"){if(items.length>=100)M.fail("EVIDENCE_LIMIT");const topic=enumValue(a.topic,topics),classification=enumValue(a.classification,classes),eventId=a.eventId??null;if(eventId!==null&&!resolve(sources,eventId))M.fail("UNKNOWN_EVENT");const note=bounded(a.note??"",5000);if(items.reduce((n,x)=>n+x.note.length,0)+note.length>200000)M.fail("NOTE_LIMIT");items.push({id:next++,topic,classification,eventId,note})}
  else if(a.action==="hypothesis"){if(hypotheses.length>=50)M.fail("HYPOTHESIS_LIMIT");hypotheses.push({id:next++,topic:enumValue(a.topic,topics),status:enumValue(a.status,states),note:bounded(a.note??"",1000)})}
  else if(a.action==="remove"){if(!Number.isSafeInteger(a.id))M.fail("INVALID_EVIDENCE");items=items.filter(x=>x.id!==a.id);hypotheses=hypotheses.filter(x=>x.id!==a.id)}
  else if(a.action==="note")privateNote=bounded(a.note??"",5000);
  else if(a.action!=="view")M.fail("INVALID_EVIDENCE_ACTION");
  return view(sources)
 }
 function snapshot(sources){
  const summary=[...sources.values()].map(s=>({sourceId:s.id,synthetic:s.kind==="synthetic",profile:s.opts.profile,clockMs:s.clockMs,counts:s.counts}));
  const result={schema:"toolbox-log-evidence-v1",classification:"minimised-review-required",sources:summary,bookmarks:bookmarks.map(eventId=>({eventId,resolved:!!resolve(sources,eventId)})),items:items.map(({id,topic,classification,eventId})=>({id,topic,classification,eventId,resolved:eventId?!!resolve(sources,eventId):null})),hypotheses:hypotheses.map(({id,topic,status})=>({id,topic,status})),caveat:"Selected evidence only; raw logs, identifiers from logs, filenames and private notes omitted. Not forensic evidence or a diagnosis."};
  const text=JSON.stringify(result,null,2);if(encoder.encode(text).length>MAX_EXPORT)M.fail("EXPORT_LIMIT");return {text,requiresReview:true}
 }
 function restore(text){bounded(text,MAX_EXPORT);let o;try{o=JSON.parse(text)}catch{M.fail("INVALID_SNAPSHOT")}
  if(!o||o.schema!=="toolbox-log-evidence-v1"||!Array.isArray(o.items)||o.items.length>100||!Array.isArray(o.hypotheses)||o.hypotheses.length>50||!Array.isArray(o.bookmarks)||o.bookmarks.length>500)M.fail("INVALID_SNAPSHOT");
  // Imported references intentionally unresolved, never matched against a new session.
  const eventId=v=>{if(v===null||v===undefined)return null;if(typeof v!=="string"||!/^(?:restored:)?S\d{1,10}:\d{1,10}:\d{1,10}$/.test(v))M.fail("INVALID_SNAPSHOT");return v.startsWith("restored:")?v:"restored:"+v};
  let counter=1;const bi=o.bookmarks.map(x=>eventId(x.eventId));if(bi.some(x=>x===null))M.fail("INVALID_SNAPSHOT");
  const it=o.items.map(x=>({id:counter++,topic:enumValue(x.topic,topics),classification:enumValue(x.classification,classes),eventId:eventId(x.eventId),note:""}));
  const hy=o.hypotheses.map(x=>({id:counter++,topic:enumValue(x.topic,topics),status:enumValue(x.status,states),note:""}));
  bookmarks=bi;items=it;hypotheses=hy;next=counter;privateNote="";
 }
 return {action,view,snapshot,restore};
}
const api=Object.freeze({redact,generate,create,classes,topics,states});if(typeof module!=="undefined")module.exports=api;else root.toolboxLogEvidence=api;
})(globalThis);
