"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel,A=typeof module!=="undefined"?require("./log-analysis.js"):root.toolboxLogAnalysis;
const modes=Object.freeze(["timeline","correlation","trace","comparison"]),keys=["request","trace","correlation","transaction"],fault=new Set(["ERROR","CRITICAL","FATAL"]);
const yieldTask=()=>new Promise(r=>setTimeout(r,0)),cancel=c=>{if(c?.())M.fail("CANCELLED")};
function ids(s,v){if(!Array.isArray(v)||!v.length||v.length>M.LIMIT.sources||new Set(v).size!==v.length||v.some(x=>!s.has(x)))M.fail("INVALID_SOURCE_SCOPE");return v}
function integer(v,min,max){if(!Number.isSafeInteger(v)||v<min||v>max)M.fail("INVALID_RANGE");return v}
function time(s,e){return e.time.epochMs===null?null:{ms:e.time.epochMs+s.clockMs,ns:e.time.subMsNs}}
function cmp(a,b){return a.t===null?(b.t===null?0:1):b.t===null?-1:a.t.ms-b.t.ms||a.t.ns-b.t.ns}
function projection(x){return {eventId:x.e.id,sourceId:x.s.id,time:x.t,severity:x.e.severity.normalised}}
function page(rows,o){const start=integer(o.start??0,0,30000),size=integer(o.size??50,1,200),out=[];let bytes=0,i=start;for(;i<rows.length&&out.length<size;i++){const n=new TextEncoder().encode(JSON.stringify(rows[i])).length+1;if(bytes+n>196608)break;out.push(rows[i]);bytes+=n}return {rows:out,totalRows:rows.length,next:i<rows.length?i:null}}
async function collect(sources,selected,o,check,progress){let out=[],total=0,unknownTime=0,excluded=0,done=0;const from=o.fromMs??null,to=o.toMs??null;
 for(const v of [from,to])if(v!==null)integer(v,-8640000000000000,8640000000000000);if(from!==null&&to!==null&&from>to)M.fail("INVALID_RANGE");
 for(const id of selected)total+=sources.get(id).events.length;
 for(const id of selected){const s=sources.get(id);for(const e of s.events){cancel(check);if(++done%256===0){progress?.(done,total);await yieldTask();cancel(check)}const t=time(s,e);if(t===null)unknownTime++;if(from!==null&&(t===null||t.ms<from)||to!==null&&(t===null||t.ms>to)){excluded++;continue}out.push({s,e,t})}}
 return {out,total,unknownTime,excluded}}
function counts(list){const levels=Object.fromEntries(M.levels.map(k=>[k,0])),coverage={recognised:0,partial:0,unparsed:0,malformed:0};let unknown=0,invalidDuration=0,missingDuration=0;const durations=[];for(const x of list){levels[x.e.severity.normalised]++;coverage[x.e.parseStatus]++;if(x.t===null)unknown++;if(x.e.duration)durations.push(x.e.duration.milliseconds);else if(x.e.issues.includes("INVALID_DURATION"))invalidDuration++;else missingDuration++}return {events:list.length,levels,coverage,unknownTime:unknown,validDurations:durations.length,invalidDuration,missingDuration,durations:A.stats(durations)}}
async function analyse(sources,mode,o={},check,progress){
 if(!modes.includes(mode)||!o||typeof o!=="object"||Array.isArray(o))M.fail("INVALID_ANALYSIS");
 const caveat="Recorded evidence only. Time proximity or matching identifiers do not establish causation.";
 if(mode==="comparison"){
  const a=ids(sources,o.left),b=ids(sources,o.right);if(a.some(x=>b.includes(x)))M.fail("OVERLAPPING_SOURCE_SCOPE");
  const l=await collect(sources,a,{fromMs:o.leftFromMs,toMs:o.leftToMs},check,progress),r=await collect(sources,b,{fromMs:o.rightFromMs,toMs:o.rightToMs},check,progress);
  const lc=counts(l.out),rc=counts(r.out),map=new Map();let units=0;
  for(const [list,side] of [[l.out,"left"],[r.out,"right"]])for(const x of list){cancel(check);const sig=x.e.message;if(sig===null)continue;let g=map.get(sig);if(!g){if(map.size>=10000||(units+=sig.length)>2000000)M.fail("SIGNATURE_LIMIT");g={signature:sig,left:0,right:0};map.set(sig,g)}g[side]++}
  const window=(from,to)=>Number.isSafeInteger(from)&&Number.isSafeInteger(to)&&to>from?(to-from)/1000:null;
  const lw=window(o.leftFromMs,o.leftToMs),rw=window(o.rightFromMs,o.rightToMs);
  return {mode,caveat,left:{sourceIds:a,total:l.total,excluded:l.excluded,...lc,windowSeconds:lw,eventsPerSecond:lw===null?null:lc.events/lw},right:{sourceIds:b,total:r.total,excluded:r.excluded,...rc,windowSeconds:rw,eventsPerSecond:rw===null?null:rc.events/rw},comparable:o.comparable===true&&lw!==null&&lw===rw,meaning:"Counts describe selected records, not actual coverage; zero means no selected matching record.",...page([...map.values()].sort((a,b)=>Math.abs(b.right-b.left)-Math.abs(a.right-a.left)),o)};
 }
 const chosen=ids(sources,o.sourceIds??[...sources.keys()]),c=await collect(sources,chosen,o,check,progress),base={mode,caveat,sourceIds:chosen,total:c.total,selected:c.out.length,excluded:c.excluded,unknownTime:c.unknownTime,coverage:counts(c.out).coverage};
 if(mode==="timeline"){
  const width=integer(o.binMs??60000,1,86400000),known=c.out.filter(x=>x.t!==null).sort(cmp);
  if(!known.length)return {...base,binMs:width,known:0,bins:0,largestGapMs:null,...page([],o)};
  const first=BigInt(known[0].t.ms),last=BigInt(known.at(-1).t.ms),w=BigInt(width),n=(last-first)/w+1n;if(n>2000n)M.fail("TIMELINE_BIN_LIMIT");
  const bins=Array.from({length:Number(n)},(_,i)=>({startMs:Number(first+BigInt(i)*w),events:0,faults:0,levels:Object.fromEntries(M.levels.map(k=>[k,0]))}));let gap=0;
  for(let i=0;i<known.length;i++){const x=known[i],b=bins[Number((BigInt(x.t.ms)-first)/w)],level=x.e.severity.normalised;b.events++;b.levels[level]++;if(fault.has(level))b.faults++;if(i)gap=Math.max(gap,x.t.ms-known[i-1].t.ms+(x.t.ns-known[i-1].t.ns)/1e6)}
  return {...base,binMs:width,known:known.length,bins:bins.length,largestGapMs:known.length>1?gap:null,meaning:"Bins anchored at earliest selected known timestamp; empty intervals are not proof of inactivity.",...page(bins,o)};
 }
 const key=o.key??"correlation";if(!keys.includes(key))M.fail("INVALID_ID_FIELD");
 if(mode==="correlation"&&o.method==="time"){
  if(chosen.length!==2||o.confirmed!==true)M.fail("TIME_CORRELATION_CONFIRMATION");const window=integer(o.windowMs??1000,0,3600000),left=c.out.filter(x=>x.s.id===chosen[0]&&x.t!==null).sort(cmp),right=c.out.filter(x=>x.s.id===chosen[1]&&x.t!==null).sort(cmp),pairs=[];let low=0,high=0;
  const ns=x=>BigInt(x.t.ms)*1000000n+BigInt(x.t.ns),w=BigInt(window)*1000000n;
  for(let i=0;i<left.length;i++){cancel(check);if(i%256===0)await yieldTask();const a=left[i],t=ns(a);while(low<right.length&&ns(right[low])<t-w)low++;high=Math.max(high,low);while(high<right.length&&ns(right[high])<=t+w)high++;if(pairs.length+high-low>20000)M.fail("CORRELATION_PAIR_LIMIT");for(let j=low;j<high;j++)pairs.push({left:projection(a),right:projection(right[j]),deltaMs:Number(ns(right[j])-t)/1e6})}
  return {...base,method:"time",windowMs:window,candidatePairs:pairs.length,...page(pairs,o)};
 }
 if(mode==="correlation"&&o.method!==undefined&&o.method!=="id")M.fail("INVALID_CORRELATION_METHOD");
 const map=new Map();let missing=0,units=0;for(const x of c.out){const k=x.e.ids[key];if(typeof k!=="string"||!k){missing++;continue}let g=map.get(k);if(!g){if(map.size>=10000||(units+=k.length)>2000000)M.fail("TRACE_GROUP_LIMIT");g=[];map.set(k,g)}g.push(x)}
 if(mode==="correlation"){
  const rows=[];for(const [identifier,g] of map){const src=new Map();for(const x of g)src.set(x.s.id,(src.get(x.s.id)||0)+1);if(src.size<2)continue;rows.push({identifier,events:g.length,sources:[...src].map(([sourceId,count])=>({sourceId,count})),ambiguous:[...src.values()].some(n=>n>1),examples:g.slice(0,10).map(projection)})}
  return {...base,method:"id",key,missingIdentifier:missing,matchedGroups:rows.length,meaning:"Exact case-sensitive identifier, selected field only; repeated IDs may represent unrelated requests.",...page(rows,o)};
 }
 const start=o.startMarker,end=o.endMarker;M.text(start,512);M.text(end,512);if(!start||!end||start===end)M.fail("INVALID_TRACE_MARKERS");
 const rows=[];for(const [identifier,g] of map){cancel(check);const starts=g.filter(x=>x.e.message===start),ends=g.filter(x=>x.e.message===end),ordered=g.slice().sort(cmp);let durationMs=null,status="incomplete";
 if(starts.length>1||ends.length>1)status="ambiguous";else if(starts.length===1&&ends.length===1){if(starts[0].t===null||ends[0].t===null)status="unknown-time";else{const d=cmp(ends[0],starts[0]);if(d<0)status="out-of-order";else{status="observed-boundaries";durationMs=ends[0].t.ms-starts[0].t.ms+(ends[0].t.ns-starts[0].t.ns)/1e6}}}
 rows.push({identifier,events:g.length,starts:starts.length,ends:ends.length,status,durationMs,observations:ordered.slice(0,50).map(projection),observationsLimited:g.length>50})}
 return {...base,key,missingIdentifier:missing,meaning:"Exact message markers; elapsed between recorded boundaries only, not inferred execution spans.",...page(rows,o)};
}
const api=Object.freeze({analyse,modes});if(typeof module!=="undefined")module.exports=api;else root.toolboxLogCorrelation=api;
})(globalThis);
