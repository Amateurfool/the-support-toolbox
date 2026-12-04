"use strict";
(function(root){
const MAX=200000,MAX_ITEMS=30;
const classifications=Object.freeze(["Measured","Imported","Observed","Inferred","Unverified"]);
const topics=Object.freeze(["Connectivity","DNS / domain","HTTP / cache","TLS","Latency","Packet evidence","HAR","Other"]);
const hypotheses=Object.freeze(["DNS resolution","Routing / path","Transport reliability","TLS / certificate","HTTP / application","Cache / service worker","Local device / browser","Other / undetermined"]);
const states=Object.freeze(["Open","Supporting evidence noted","Contrary evidence noted","Inconclusive"]);
const sources=["Connectivity comparison","HAR timeline comparison","Packet export","Latency comparison","Manual observation","DNS resolver comparison","Email DNS evidence","DNS delegation evidence","RDAP registration evidence","TLS certificate evidence","HTTP cache evidence"];
const num=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1e12?v:null;
const bool=v=>typeof v==="boolean"?v:null;
const fields=(o,keys)=>Object.fromEntries(keys.map(k=>[k,num(o?.[k])]));
const dist=o=>fields(o,["samples","min","median","p95","max"]);
function json(text){if(typeof text!=="string"||text.length>MAX)throw Error("Input exceeds 200,000 characters.");let o;try{o=JSON.parse(text)}catch{throw Error("Provide supported JSON evidence.");}if(!o||typeof o!=="object"||Array.isArray(o))throw Error("Expected one report object.");return o}
const counts=o=>fields(o,["total","invalid","success","httpError","noStatus","otherStatus","timeouts","cacheMarked","serviceWorkerMarked"]);
const timing=o=>Object.fromEntries(["blocked","dns","connect","ssl","wait","receive","duration"].map(k=>[k,fields(o?.[k],["samples","medianMs","maxMs"])]));
const extra=Object.freeze([
 {label:sources[5],input:"Pasted DNS evidence, not live resolution",topic:"DNS / domain",keys:["answerRecordsA","answerRecordsB","unrecognisedLinesA","unrecognisedLinesB","unsupportedRecordsA","unsupportedRecordsB","onlyA","onlyB","matchingSupportedRecords"],flags:["matchingQuestion","sameReportedStatus","reportedADA","reportedADB"],enums:{statusA:["NOERROR","FORMERR","SERVFAIL","NXDOMAIN","NOTIMP","REFUSED"],statusB:["NOERROR","FORMERR","SERVFAIL","NXDOMAIN","NOTIMP","REFUSED"]}},
 {label:sources[6],input:"Pasted email DNS evidence",topic:"DNS / domain",keys:["owners","mxRecords","spfRecords","dmarcRecords","dkimRecords","aliases","issues","unrecognisedLines","unsupportedOrMalformedRdata"],flags:[],enums:{}},
 {label:sources[7],input:"Pasted parent and child DNS evidence",topic:"DNS / domain",keys:["parentOwners","childOwners","parentNameservers","childNameservers","onlyParent","onlyChild","matching","parentDSRecords","childDNSKEYRecordsShown"],flags:["comparable"],enums:{}},
 {label:sources[8],input:"Imported RDAP domain JSON, not live registration data",topic:"DNS / domain",keys:["nameservers","events","statusCount","otherStatusCount"],flags:["reportedDelegationSigned","reportedZoneSigned"],enums:{}},
 {label:sources[9],input:"Manually supplied TLS certificate evidence",topic:"TLS",keys:["sanCount","unsupportedSanCount"],flags:[],signed:["secondsUntilStatedExpiry"],enums:{nameObservation:["Matching DNS SAN shown","No matching supported SAN shown; some entries unsupported","No matching DNS SAN shown"],validityObservation:["Before stated validity","After stated validity","Within stated validity dates"],reportedProtocol:["TLS 1.0","TLS 1.1","TLS 1.2","TLS 1.3"]}},
 {label:sources[10],input:"Pasted HTTP response evidence",topic:"HTTP / cache",keys:["status","maxAgeSeconds","sharedMaxAgeSeconds","reportedAgeSeconds","malformedDirectiveCount","unknownDirectiveCount","unrecognisedHeaderLines"],flags:["noStore","noCache","private","public","etagPresent","setCookiePresent","varyPresent"],enums:{}}
]);
const arrCount=v=>Array.isArray(v)&&v.length<=2000?v.length:null;
function extraProject(def,v){
 const metrics={...fields(v,def.keys),...Object.fromEntries(def.flags.map(k=>[k,bool(v?.[k])])),...Object.fromEntries((def.signed||[]).map(k=>[k,typeof v?.[k]==="number"&&Number.isFinite(v[k])&&Math.abs(v[k])<=1e12?v[k]:null])),...Object.fromEntries(Object.entries(def.enums).map(([k,allowed])=>[k,allowed.includes(v?.[k])?v[k]:null]))};
 return {source:def.label,topic:def.topic,classification:"Imported",synthetic:null,metrics};
}
function extraRaw(def,o){
 const c=o.comparison,a=o.resolverA,b=o.resolverB;
 switch(def.label){
 case sources[5]:
  if(!a||!b)throw Error("DNS resolver summaries missing.");
  return {answerRecordsA:a.answerRecords,answerRecordsB:b.answerRecords,unrecognisedLinesA:a.unrecognisedLines,unrecognisedLinesB:b.unrecognisedLines,unsupportedRecordsA:a.unsupportedOrMalformedRdata,unsupportedRecordsB:b.unsupportedOrMalformedRdata,matchingQuestion:o.matchingQuestion,sameReportedStatus:c?.sameReportedStatus,reportedADA:a.reportedAD,reportedADB:b.reportedAD,statusA:a.reportedStatus,statusB:b.reportedStatus,onlyA:arrCount(c?.onlyA),onlyB:arrCount(c?.onlyB),matchingSupportedRecords:c?.matchingSupportedRecords};
 case sources[6]:{
  if(arrCount(o.owners)===null||o.owners.some(x=>!x||typeof x!=="object"||Array.isArray(x)))throw Error("Email evidence owner list missing or oversized.");
  const total=k=>{const values=o.owners.map(x=>arrCount(x[k]));return values.includes(null)?null:values.reduce((a,b)=>a+b,0)};
  return {owners:o.owners.length,mxRecords:total("mx"),spfRecords:total("spf"),dmarcRecords:total("dmarc"),dkimRecords:total("dkim"),aliases:total("aliases"),issues:total("issues"),unrecognisedLines:o.unrecognisedLines,unsupportedOrMalformedRdata:o.unsupportedOrMalformedRdata};
 }
 case sources[7]:return {parentOwners:arrCount(o.parentOwners),childOwners:arrCount(o.childOwners),parentNameservers:arrCount(o.parentNameservers),childNameservers:arrCount(o.childNameservers),comparable:c!==null&&typeof c==="object"&&!Array.isArray(c)?true:c===null?false:null,onlyParent:arrCount(c?.onlyParent),onlyChild:arrCount(c?.onlyChild),matching:arrCount(c?.matching),parentDSRecords:o.parentDSRecords,childDNSKEYRecordsShown:o.childDNSKEYRecordsShown};
 case sources[8]:return {nameservers:arrCount(o.nameservers),events:arrCount(o.events),statusCount:arrCount(o.status),otherStatusCount:o.otherStatusCount,reportedDelegationSigned:o.reportedDelegationSigned,reportedZoneSigned:o.reportedZoneSigned};
 case sources[9]:return o;
 case sources[10]:{
  const has=k=>Array.isArray(o.directives)&&o.directives.length<=100?o.directives.includes(k):null;
  return {...fields(o,def.keys),noStore:has("no-store"),noCache:has("no-cache"),private:has("private"),public:has("public"),etagPresent:o.headerPresence?.etag,setCookiePresent:o.headerPresence?.["set-cookie"],varyPresent:o.headerPresence?.vary};
 }
 }
}
function project(o){
 const def=extra.find(d=>d.input===o.source);if(def)return extraProject(def,extraRaw(def,o));
 let source,topic,metrics;
 if(o.schema==="toolbox-connectivity-comparison-v2"&&Array.isArray(o.roles)&&o.roles.length===3){
  source=sources[0];topic="Connectivity";
  const outcomes=["Not checked","Loads normally","Loads slowly","Partially loads","Fails to load","Access denied / HTTP error"];
  metrics={comparable:bool(o.comparison?.confirmedComparable),roles:o.roles.map((r,i)=>({slot:i+1,outcome:outcomes.includes(r?.outcome)?r.outcome:"Not checked",observedSeconds:num(r?.observedSeconds),har:r?.har?{counts:counts(r.har.counts),timings:timing(r.har.timings)}:null,windows:r?.windows?{remotePort:num(r.windows.remotePort),tcpTestSucceeded:bool(r.windows.tcpTestSucceeded),pingSucceeded:bool(r.windows.pingSucceeded),pingReplyRttMs:num(r.windows.pingReplyRttMs)}:null}))};
 }else if(o.source==="Local HAR capture comparison"&&Array.isArray(o.captures)&&o.captures.length===3){
  source=sources[1];topic="HAR";metrics={comparable:bool(o.confirmedComparable),captures:o.captures.map((r,i)=>r?{slot:i+1,...fields(r,["validRequests","httpErrorPercent","explicitConnectionTimeoutPercent","peakOverlappingRequests","observedRequestSpanMs"]),duration:dist(r.duration)}:null)};
 }else if(o.source==="Selected Wireshark/TShark packet export"&&o.counts&&typeof o.counts==="object"){
  source=sources[2];topic="Packet evidence";metrics={counts:fields(o.counts,["rows","tcpRows","nonTcpRows","invalidRows","duplicateFrames","suspectedRetransmissionRows","duplicateAckRows","zeroWindowRows","unknownMarkerRows"]),...fields(o,["distinctTcpStreams","streamsWithRetransmissionMarkers","markedTcpRowPercent","observedTcpSpanSeconds"]),reportedAckRttMs:dist(o.reportedAckRttMs)};
 }else if(o.source==="Supplied latency evidence"&&o.affected&&o.comparison){
  source=sources[3];topic="Latency";const side=x=>fields(x,["attempts","timeoutCount","timeoutPercent","exactSamples","censoredSamples","medianExactMs","p95ExactMs","reportedPacketLossPercent"]);metrics={affected:side(o.affected),comparison:side(o.comparison)};
 }else throw Error("Unsupported report. Use one of the ten supported networking report formats.");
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
  if(!e||!e.metrics||!sources.includes(e.source))throw Error("Invalid evidence item.");const m=e.metrics;const def=extra.find(d=>d.label===e.source);if(def)return extraProject(def,m);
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
function handover(items,claims){
 const report=snapshot(items,claims);
 const fmt=v=>v===null||v===undefined?"unknown":String(v);
 const lines=["NETWORK INVESTIGATION — MINIMISED HANDOVER","Engineer-supplied evidence; not authenticated or a verified diagnosis.","Evidence entries: "+report.evidence.length+"; hypotheses: "+report.hypotheses.length,"Full reviewed snapshot contains more detailed metrics. Private notes and identifiers excluded."];
 const brief=e=>{
  const m=e.metrics;
  if(e.source===sources[0])return m.roles.map(r=>"slot "+r.slot+": "+r.outcome+", observed seconds "+fmt(r.observedSeconds)+", HAR requests "+fmt(r.har?.counts.total)+", timeouts "+fmt(r.har?.counts.timeouts)+(r.windows?", TCP "+fmt(r.windows.tcpTestSucceeded)+", ping "+fmt(r.windows.pingSucceeded)+", port "+fmt(r.windows.remotePort):"")).join("; ")+"; comparable "+fmt(m.comparable);
  if(e.source===sources[1])return m.captures.map((r,i)=>r?"slot "+(i+1)+": requests "+fmt(r.validRequests)+", median ms "+fmt(r.duration.median)+", timeout % "+fmt(r.explicitConnectionTimeoutPercent):"slot "+(i+1)+": not supplied").join("; ")+"; comparable "+fmt(m.comparable);
  if(e.source===sources[2])return "TCP rows "+fmt(m.counts.tcpRows)+", retransmission-marked rows "+fmt(m.counts.suspectedRetransmissionRows)+", unknown markers "+fmt(m.counts.unknownMarkerRows)+", ACK RTT median ms "+fmt(m.reportedAckRttMs.median);
  if(e.source===sources[3])return ["affected","comparison"].map(k=>k+": median ms "+fmt(m[k].medianExactMs)+", reported loss % "+fmt(m[k].reportedPacketLossPercent)+", explicit timeout % "+fmt(m[k].timeoutPercent)).join("; ");
  return Object.entries(m).map(([k,v])=>k+": "+fmt(v)).join("; ");
 };
 for(const e of report.evidence)lines.push("#"+e.number+" | "+e.topic+" | "+e.classification+" | "+e.source+" | "+(e.synthetic===true?"SYNTHETIC":e.synthetic===false?"not marked synthetic; unverified":"synthetic origin unknown"),brief(e));
 for(const c of report.hypotheses)lines.push("Hypothesis: "+c.topic+" — "+c.state+"; evidence "+(c.evidenceNumbers.join(", ")||"not linked"));
 lines.push(...report.limitations);const result=lines.join("\n");if(result.length>50000)throw Error("Handover exceeds transfer limit; reduce evidence or export snapshot.");return result;
}
const api=Object.freeze({handover,classifications,topics,hypotheses,states,importEvidence,manual,snapshot,restore,MAX,MAX_ITEMS});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxNetworkInvestigation=api;
})(typeof window!=="undefined"?window:globalThis);
