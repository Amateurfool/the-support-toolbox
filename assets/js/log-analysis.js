"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel;
const L=M.LIMIT,MAX_GROUPS=10000,MAX_KEY_UNITS=2000000,MAX_FRAME=100,MAX_SEQ=8;
const modes=Object.freeze(["errors","stack","patterns","performance"]);
const fault=new Set(["FATAL","CRITICAL","ERROR"]);
const statuses=["recognised","partial","unparsed","malformed"];
const yieldTask=()=>new Promise(r=>setTimeout(r,0));
const checkCancel=check=>{if(check?.())M.fail("CANCELLED")};
function scope(options,sources){
 if(!options||typeof options!=="object"||Array.isArray(options))M.fail("INVALID_ANALYSIS");
 const ids=options.sourceIds??[...sources.keys()];
 if(!Array.isArray(ids)||ids.length>L.sources||new Set(ids).size!==ids.length||ids.some(id=>!sources.has(id)))M.fail("INVALID_SOURCE_SCOPE");
 const sev=options.severity??null;if(sev!==null&&!M.levels.includes(sev))M.fail("INVALID_SEVERITY");
 const query=options.query??"";M.text(query,512);
 const component=options.component??null;if(component!==null)M.text(component,L.field);
 const start=options.start??0,size=options.size??50;if(!Number.isSafeInteger(start)||start<0||start>MAX_GROUPS||!Number.isSafeInteger(size)||size<1||size>L.page)M.fail("INVALID_PAGE");
 const from=options.fromMs??null,to=options.toMs??null;
 if([from,to].some(x=>x!==null&&(!Number.isSafeInteger(x)||Math.abs(x)>8640000000000000))||from!==null&&to!==null&&from>to)M.fail("INVALID_FILTER");
 return {ids,sev,query,component,start,size,from,to};
}
function normalise(text,rules){
 if(typeof text!=="string"||text.length>L.field)M.fail("INVALID_MESSAGE");
 if(rules.includes("guid"))text=text.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,"[GUID]");
 if(rules.includes("timestamp"))text=text.replace(/\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})?/g,"[TIME]");
 if(rules.includes("number"))text=text.replace(/\b\d+\b/g,"[NUMBER]");
 return text;
}
function ruleOptions(a){const r=a.normalise??[];if(!Array.isArray(r)||r.length>3||new Set(r).size!==r.length||r.some(x=>!["guid","timestamp","number"].includes(x)))M.fail("INVALID_NORMALISATION");return ["guid","timestamp","number"].filter(x=>r.includes(x))}
function compareTime(a,b){return a.ms-b.ms||a.ns-b.ns}
function groupStore(){const map=new Map();let units=0;
 return {map,add(key,e,s,fields){let g=map.get(key);if(!g){if(map.size>=MAX_GROUPS||(units+=key.length)>MAX_KEY_UNITS)M.fail("SIGNATURE_LIMIT");g={...fields,count:0,first:null,last:null,examples:[]};map.set(key,g)}
  g.count++;if(g.examples.length<5)g.examples.push(e.id);if(e.time.epochMs!==null){const t={ms:e.time.epochMs+s.clockMs,ns:e.time.subMsNs,eventId:e.id};if(!g.first||compareTime(t,g.first)<0)g.first=t;if(!g.last||compareTime(t,g.last)>0)g.last=t}return g}}
}
function page(rows,start,size){const output=[];let bytes=0,i=start;for(;i<rows.length&&output.length<size;i++){const row=rows[i],n=new TextEncoder().encode(JSON.stringify(row)).length+1;if(bytes+n>196608)break;output.push(row);bytes+=n}return {rows:output,totalGroups:rows.length,next:i<rows.length?i:null}}
function orderGroups(map){return [...map.values()].sort((a,b)=>b.count-a.count)}
/* Only known textual forms, not a language parser or cause classifier. */
function trace(text){
 const lines=text.split(/\r?\n/),frames=[],languages=new Set();let header=null,orphanFrames=0,frameCount=0;
 for(const line of lines){
  const s=line.trim();if(s.length>4096)continue;
  let kind=null,match=null;
  if(/^Traceback \(most recent call last\):$/.test(s)){languages.add("python");header=header||s;continue}
  if((match=/^File "([^"]+)", line (\d+)(?:, in (.+))?$/.exec(s)))kind="python";
  else if(/^at .+\s+in .+:line \d+$/.test(s))kind="dotnet";
  else if(/^at [\w.$<>]+\([^)]*\.java:\d+\)$/.test(s)||/^at [\w.$<>]+\((?:Native Method|Unknown Source)\)$/.test(s))kind="java";
  else if(/^at (?:.+ \()?(?:.+):\d+:\d+\)?$/.test(s))kind="javascript";
  else if(/^at [\w.$<>`]+\([^)]*\)$/.test(s))kind="dotnet-or-java";
  if(kind){languages.add(kind);frameCount++;if(!header)orphanFrames++;if(frames.length<MAX_FRAME)frames.push({kind,text:s});continue}
  if(/^(?:(?:Caused by|Suppressed):\s*)?(?:[\w.$]+(?:Exception|Error)|Exception|Error|TimeoutError|TypeError|ValueError)(?::.*)?$/.test(s)||/^(?:System\.)[\w.]+Exception(?::.*)?$/.test(s)){header=header||s}
 }
 return {header,frames,frameCount,orphanFrames,languages:[...languages],framesLimited:frameCount>frames.length};
}
function stats(values){
 if(!values.length)return null;
 values.sort((a,b)=>a-b);let mean=0;for(let i=0;i<values.length;i++)mean+=(values[i]-mean)/(i+1);
 const n=values.length,mid=Math.floor(n/2),median=n%2?values[mid]:values[mid-1]+(values[mid]-values[mid-1])/2;
 return {min:values[0],max:values[n-1],mean,median,p95:values[Math.ceil(.95*n)-1],p99:values[Math.ceil(.99*n)-1],method:"nearest-rank",unit:"ms",lowSample:n<100};
}
async function analyse(sources,mode,options={},check,progress){
 if(!modes.includes(mode))M.fail("UNSUPPORTED_ANALYSIS");
 const o=scope(options,sources),rules=ruleOptions(options),group=groupStore(),values=[],levels=Object.fromEntries(M.levels.map(x=>[x,0])),coverage=Object.fromEntries(statuses.map(x=>[x,0]));
 const sequence=options.sequence??null;if(sequence!==null&&(mode!=="patterns"||!Array.isArray(sequence)||!sequence.length||sequence.length>MAX_SEQ||sequence.some(x=>!M.levels.includes(x))))M.fail("INVALID_SEQUENCE");
 let selected=0,excluded=0,missingMessage=0,invalidDuration=0,missingDuration=0,timeoutMentions=0,faultCount=0,stackEvents=0,orphanFrames=0,frameCount=0,sequenceCount=0,done=0,unknownTime=0,exceptionHeaderCount=0;
 const sequenceExamples=[],traceExamples=[];let detailUnits=0;
 const total=o.ids.reduce((n,id)=>n+sources.get(id).events.length,0),q=o.query.toLowerCase();
 for(const id of o.ids){const s=sources.get(id),history=[];for(const e of s.events){
  checkCancel(check);if(++done%256===0){progress?.(done,total);await yieldTask();checkCancel(check)}
  const t=e.time.epochMs===null?null:e.time.epochMs+s.clockMs,level=e.severity.normalised;
  if(o.sev!==null&&level!==o.sev||o.component!==null&&e.component!==o.component||o.from!==null&&(t===null||t<o.from)||o.to!==null&&(t===null||t>o.to)||q&&!s.raw.slice(e.rawStart,e.rawEnd).toLowerCase().includes(q)){excluded++;history.length=0;continue}
  selected++;levels[level]++;coverage[e.parseStatus]++;if(t===null)unknownTime++;
  if(fault.has(level))faultCount++;
  if(e.message===null)missingMessage++;
  const message=e.message;
  if(mode==="performance"){
   if(e.duration&&Number.isFinite(e.duration.milliseconds)&&e.duration.milliseconds>=0)values.push(e.duration.milliseconds);
   else if(e.issues.includes("INVALID_DURATION"))invalidDuration++;else missingDuration++;
   if(message!==null&&/\b(?:timeout|timed out|time out)\b/i.test(message))timeoutMentions++;
  }else if(mode==="patterns"){
   if(message!==null){const signature=normalise(message,rules);group.add(signature,e,s,{signature})}
   if(sequence){history.push({level,id:e.id});if(history.length>sequence.length)history.shift();if(history.length===sequence.length&&history.every((x,i)=>x.level===sequence[i])){sequenceCount++;if(sequenceExamples.length<20)sequenceExamples.push(history.map(x=>x.id))}}
  }else{
   const tr=message===null?null:trace(message);if(tr?.header)exceptionHeaderCount++;
   if(mode==="errors"){
    if(fault.has(level)||tr?.header||e.code!==null){const signature=message===null?null:normalise(message,rules),key=JSON.stringify([level,e.code,signature]);group.add(key,e,s,{severity:level,code:e.code,signature})}
   }else if(tr&&(tr.header||tr.frameCount)){
    stackEvents++;frameCount+=tr.frameCount;orphanFrames+=tr.orphanFrames;
    const sig=tr.header===null?null:normalise(tr.header,rules),key=JSON.stringify([sig,tr.languages]);
    group.add(key,e,s,{signature:sig,languages:tr.languages});
    if(traceExamples.length<20){const item={eventId:e.id,...tr},n=JSON.stringify(item).length;if(detailUnits+n<=16000){traceExamples.push(item);detailUnits+=n}}
   }
  }
 }}
 checkCancel(check);const base={mode,scope:{sourceIds:o.ids,severity:o.sev,component:o.component,fromMs:o.from,toMs:o.to,queryApplied:!!q},total,selected,excluded,coverage,levels,unknownTime,missingMessage,normalisation:rules,caveat:"Descriptive imported evidence only; not a root-cause or security determination."};
 if(mode==="performance")return {...base,validDurations:values.length,missingDuration,invalidDuration,timeoutMentions,statistics:stats(values),timeoutMeaning:"Message mentions, not confirmed timeout events."};
 const result={...base,...page(orderGroups(group.map),o.start,o.size)};
 if(mode==="patterns")return {...result,sequence,sequenceCount,sequenceExamples,sequenceMeaning:"Adjacent selected physical event order within one source; overlapping matches counted; exclusions break a sequence."};
 if(mode==="errors")return {...result,faultCount,exceptionHeaderCount,groupMeaning:"Explicit fault severity, mapped code or recognised exception header; not all mapped codes indicate errors."};
 return {...result,stackEvents,frameCount,orphanFrames,traceExamples,detailLimited:traceExamples.length<stackEvents,traceMeaning:"Selected textual frame heuristics; ambiguous frames remain ambiguous; no inferred call chain."};
}
const api=Object.freeze({analyse,normalise,trace,stats,modes});
if(typeof module!=="undefined")module.exports=api;else root.toolboxLogAnalysis=api;
})(globalThis);
