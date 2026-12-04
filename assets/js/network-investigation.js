"use strict";
(function(root){
const MAX=200000,MAX_ITEMS=30;
const classifications=Object.freeze(["Measured","Imported","Observed","Inferred","Unverified"]);
const topics=Object.freeze(["Connectivity","DNS / domain","HTTP / cache","TLS","Latency","Packet evidence","HAR","Other"]);
const hypotheses=Object.freeze(["DNS resolution","Routing / path","Transport reliability","TLS / certificate","HTTP / application","Cache / service worker","Local device / browser","Other / undetermined"]);
const states=Object.freeze(["Open","Supporting evidence noted","Contrary evidence noted","Inconclusive"]);
const sources=["Connectivity comparison","HAR timeline comparison","Packet export","Latency comparison","Manual observation"];
const num=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1e12?v:null;
const bool=v=>typeof v==="boolean"?v:null;
const fields=(o,keys)=>Object.fromEntries(keys.map(k=>[k,num(o?.[k])]));
const dist=o=>fields(o,["samples","min","median","p95","max"]);
function json(text){if(typeof text!=="string"||text.length>MAX)throw Error("Input exceeds 200,000 characters.");let o;try{o=JSON.parse(text)}catch{throw Error("Provide supported JSON evidence.");}if(!o||typeof o!=="object"||Array.isArray(o))throw Error("Expected one report object.");return o}
const counts=o=>fields(o,["total","invalid","success","httpError","noStatus","otherStatus","timeouts","cacheMarked","serviceWorkerMarked"]);
const timing=o=>Object.fromEntries(["blocked","dns","connect","ssl","wait","receive","duration"].map(k=>[k,fields(o?.[k],["samples","medianMs","maxMs"])]));
function project(o){
 let source,topic,metrics;
 if(o.schema==="toolbox-connectivity-comparison-v2"&&Array.isArray(o.roles)&&o.roles.length===3){
  source=sources[0];topic="Connectivity";
  const outcomes=["Not checked","Loads normally","Loads slowly","Partially loads","Fails to load","Access denied / HTTP error"];
  metrics={comparable:bool(o.comparison?.confirmedComparable),roles:o.roles.map((r,i)=>({slot:i+1,outcome:outcomes.includes(r?.outcome)?r.outcome:"Not checked",observedSeconds:num(r?.observedSeconds),har:r?.har?{counts:counts(r.har.counts),timings:timing(r.har.timings)}:null}))};
 }else if(o.source==="Local HAR capture comparison"&&Array.isArray(o.captures)&&o.captures.length===3){
  source=sources[1];topic="HAR";metrics={comparable:bool(o.confirmedComparable),captures:o.captures.map((r,i)=>r?{slot:i+1,...fields(r,["validRequests","httpErrorPercent","explicitConnectionTimeoutPercent","peakOverlappingRequests","observedRequestSpanMs"]),duration:dist(r.duration)}:null)};
 }else if(o.source==="Selected Wireshark/TShark packet export"&&o.counts&&typeof o.counts==="object"){
  source=sources[2];topic="Packet evidence";metrics={counts:fields(o.counts,["rows","tcpRows","nonTcpRows","invalidRows","duplicateFrames","suspectedRetransmissionRows","duplicateAckRows","zeroWindowRows","unknownMarkerRows"]),...fields(o,["distinctTcpStreams","streamsWithRetransmissionMarkers","markedTcpRowPercent","observedTcpSpanSeconds"]),reportedAckRttMs:dist(o.reportedAckRttMs)};
 }else if(o.source==="Supplied latency evidence"&&o.affected&&o.comparison){
  source=sources[3];topic="Latency";const side=x=>fields(x,["attempts","timeoutCount","timeoutPercent","exactSamples","censoredSamples","medianExactMs","p95ExactMs","reportedPacketLossPercent"]);metrics={affected:side(o.affected),comparison:side(o.comparison)};
 }else throw Error("Unsupported report. Use Connectivity v2, HAR Timeline, Packet Export or Network Latency output.");
 return {source,topic,classification:"Imported",synthetic:source===sources[0]||source===sources[1]?bool(o.containsSyntheticExample):null,metrics};
}
function importEvidence(text){return project(json(text))}
function manual(topic,classification,elapsed){
 if(!topics.includes(topic)||!classifications.includes(classification))throw Error("Choose a supported topic and evidence classification.");
 if(typeof elapsed!=="string"||elapsed!==""&&(!/^\d{1,7}(?:\.\d{1,3})?$/.test(elapsed)||+elapsed>604800))throw Error("Relative time must be a number within seven days.");
 return {source:sources[4],topic,classification,synthetic:null,metrics:{elapsedSeconds:elapsed===""?null:+elapsed}};
}
function snapshot(items,claims){
 if(!Array.isArray(items)||items.length>MAX_ITEMS||!Array.isArray(claims)||claims.length>hypotheses.length)throw Error("Investigation limit exceeded.");
 return {schema:"toolbox-network-investigation-v1",evidence:items.map((e,i)=>({number:i+1,source:e.source,topic:e.topic,classification:e.classification,synthetic:e.synthetic,metrics:e.metrics})),hypotheses:claims.map(c=>({topic:c.topic,state:c.state,evidenceNumbers:c.evidenceNumbers.slice()})),limitations:["User-supplied evidence and classifications are not authenticated. Imported figures are not new measurements.","Hypothesis status is engineer assigned, not a verified conclusion. Missing evidence is not evidence of absence.","Private context, free text, raw inputs and absolute timestamps are excluded. Aggregate data may still be sensitive.","Timeline order is evidence collection order; optional relative observation times are not verified. No automatic diagnosis or network requests."]};
}
function restore(text){
 const o=json(text);if(o.schema!=="toolbox-network-investigation-v1"||!Array.isArray(o.evidence)||o.evidence.length>MAX_ITEMS||!Array.isArray(o.hypotheses)||o.hypotheses.length>hypotheses.length)throw Error("Invalid investigation snapshot.");
 const items=o.evidence.map(e=>{
  if(!e||!e.metrics||!sources.includes(e.source))throw Error("Invalid evidence item.");const m=e.metrics;
  switch(e.source){
   case sources[0]:return project({schema:"toolbox-connectivity-comparison-v2",containsSyntheticExample:e.synthetic,comparison:{confirmedComparable:m.comparable},roles:m.roles});
   case sources[1]:return project({source:"Local HAR capture comparison",containsSyntheticExample:e.synthetic,confirmedComparable:m.comparable,captures:m.captures});
   case sources[2]:return project({source:"Selected Wireshark/TShark packet export",...fields(m,["distinctTcpStreams","streamsWithRetransmissionMarkers","markedTcpRowPercent","observedTcpSpanSeconds"]),counts:m.counts,reportedAckRttMs:m.reportedAckRttMs});
   case sources[3]:return project({source:"Supplied latency evidence",affected:m.affected,comparison:m.comparison});
   default:if(m.elapsedSeconds!==null&&(typeof m.elapsedSeconds!=="number"||!Number.isFinite(m.elapsedSeconds)))throw Error("Invalid relative time.");return manual(e.topic,e.classification,m.elapsedSeconds===null?"":String(m.elapsedSeconds));
  }
 });
 const seen=new Set(),claims=o.hypotheses.map(c=>{if(!c||!hypotheses.includes(c.topic)||!states.includes(c.state)||seen.has(c.topic)||!Array.isArray(c.evidenceNumbers)||c.evidenceNumbers.length>MAX_ITEMS||c.evidenceNumbers.some(n=>!Number.isInteger(n)||n<1||n>items.length))throw Error("Invalid hypothesis reference.");seen.add(c.topic);return {topic:c.topic,state:c.state,evidenceNumbers:[...new Set(c.evidenceNumbers)]}});
 return {items,claims};
}
const api=Object.freeze({classifications,topics,hypotheses,states,importEvidence,manual,snapshot,restore,MAX,MAX_ITEMS});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxNetworkInvestigation=api;
})(typeof window!=="undefined"?window:globalThis);
