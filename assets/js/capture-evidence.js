"use strict";
(function(root){
const har=typeof module==="object"&&module.exports?require("./network-evidence.js"):root.toolboxNetworkEvidence;
const data=typeof module==="object"&&module.exports?require("./data.js"):root.toolboxData;
const MAX_ROWS=10000,MAX_TEXT=1000000,MAX_TIMELINE=200;
const duration=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=86400000?v:null;
const round=v=>Number(v.toFixed(3));
function distribution(a){const v=a.slice().sort((x,y)=>x-y),n=v.length;return {samples:n,min:n?v[0]:null,median:n?round((v[(n-1)>>1]+v[n>>1])/2):null,p95:n?v[Math.ceil(n*.95)-1]:null,max:n?v[n-1]:null}}
function timestamp(s){if(typeof s!=="string"||s.length>40||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(s))return null;const [year,month,day]=s.slice(0,10).split("-").map(Number);const check=new Date(0);check.setUTCFullYear(year,month-1,day);if(check.getUTCFullYear()!==year||check.getUTCMonth()!==month-1||check.getUTCDate()!==day||+s.slice(11,13)>23||+s.slice(14,16)>59||+s.slice(17,19)>59)return null;const n=Date.parse(s);return Number.isFinite(n)?n:null}
function validEntry(e){if(!e||typeof e.request?.url!=="string"||!e.response||typeof e.response!=="object"||Array.isArray(e.response))return false;try{return ["http:","https:"].includes(new URL(e.request.url).protocol)}catch{return false}}
const errorNames={"ERR_CONNECTION_TIMED_OUT":"Connection timeout","ERR_TIMED_OUT":"Timeout","ERR_NAME_NOT_RESOLVED":"Name not resolved","ERR_CONNECTION_RESET":"Connection reset","ERR_CONNECTION_REFUSED":"Connection refused","ERR_ABORTED":"Aborted","ERR_CERT_DATE_INVALID":"Certificate date error","ERR_CERT_AUTHORITY_INVALID":"Certificate authority error"};
function timeline(text){
 const aggregate=har.analyseHar(text),entries=JSON.parse(text).log.entries,rows=[],intervals=[],durations=[],errors=Object.create(null);
 let missingStart=0,missingDuration=0,invalidPhaseTotals=0;
 for(let i=0;i<entries.length;i++){
  const e=entries[i];if(!validEntry(e))continue;
  const start=timestamp(e.startedDateTime),total=duration(e.time),status=Number.isInteger(e.response.status)&&e.response.status>=100&&e.response.status<=599?e.response.status:null;
  const raw=e._error??e.response._error,code=typeof raw==="string"?raw.replace(/^net::/,""):"";
  const error=Object.hasOwn(errorNames,code)?errorNames[code]:raw?"Other reported error":null;
  if(error)errors[error]=(errors[error]??0)+1;
  if(start===null)missingStart++;if(total===null)missingDuration++;else durations.push(total);
  const phases=Object.fromEntries(["blocked","dns","connect","send","wait","receive","ssl"].map(k=>[k,duration(e.timings?.[k])]));
  const sum=["blocked","dns","connect","send","wait","receive"].reduce((n,k)=>n+(phases[k]??0),0);
  const phasesComplete=["send","wait","receive"].every(k=>phases[k]!==null);
  const consistent=total!==null&&phasesComplete&&Math.abs(sum-total)<=Math.max(1,total*.01)&&(phases.ssl===null||phases.connect!==null&&phases.ssl<=phases.connect);
  if(total!==null&&!consistent)invalidPhaseTotals++;
  if(start!==null&&total!==null){rows.push({request:i+1,start,total,status,error,phases:consistent?phases:null});if(total>0)intervals.push([start,start+total])}
 }
 rows.sort((a,b)=>a.start-b.start||a.request-b.request);
 const base=rows[0]?.start??null,span=base===null?null:round(Math.max(...rows.map(r=>r.start+r.total))-base);
 const events=intervals.flatMap(([a,b])=>[[a,1],[b,-1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 let current=0,peak=0;for(const [,delta] of events){current+=delta;peak=Math.max(peak,current)}
 const displayed=rows.slice(0,MAX_TIMELINE).map(({start,...r})=>({...r,offsetMs:round(start-base)}));
 return {source:"Imported HAR timing evidence",aggregate,requestDurationMs:distribution(durations),errorCategories:errors,missingStart,missingDuration,invalidPhaseTotals,observedRequestSpanMs:span,peakOverlappingRequests:rows.length?peak:null,timedRequests:rows.length,displayedRequests:displayed.length,omittedTimelineRows:rows.length-displayed.length,timeline:displayed,limitations:["Relative timing only; raw URLs, headers, bodies, names, identifiers and absolute timestamps omitted.","Peak overlap counts positive-duration request intervals, not TCP connections. Missing timings and truncated display affect interpretation; peak uses all supported intervals.","Phase details are shown only for compatible phase totals; TLS is already part of connect. No root cause or complete page-load measurement."]};
}
function multi(captures,confirmed){
 if(!Array.isArray(captures)||captures.length>3)throw Error("Up to three capture slots.");
 const summaries=captures.map((c,i)=>{if(!c)return null;const n=c.aggregate.counts.total-c.aggregate.counts.invalid;return {slot:i+1,validRequests:n,httpErrorPercent:n?round(c.aggregate.counts.httpError/n*100):null,explicitConnectionTimeoutPercent:n?round(c.aggregate.counts.timeouts/n*100):null,duration:c.requestDurationMs,peakOverlappingRequests:c.peakOverlappingRequests,observedRequestSpanMs:c.observedRequestSpanMs}});
 const dif=(a,b)=>a===null||b===null?null:round(a-b);
 return {source:"Local HAR capture comparison",confirmedComparable:confirmed===true,captures:summaries,differences:confirmed===true&&summaries[0]?summaries.slice(1).map(b=>b?{againstSlot:b.slot,firstMinusOtherMedianMs:dif(summaries[0].duration.median,b.duration.median),firstMinusOtherTimeoutPercentagePoints:dif(summaries[0].explicitConnectionTimeoutPercent,b.explicitConnectionTimeoutPercent)}:null):null,limitations:["Compare like-for-like targets, devices and capture settings. Capture slots are not matched resource-by-resource.","Missing evidence remains unknown; aggregate figures may still be sensitive."]};
}
const fields=["frame.number","frame.time_relative","tcp.stream","tcp.analysis.retransmission","tcp.analysis.fast_retransmission","tcp.analysis.spurious_retransmission","tcp.analysis.duplicate_ack","tcp.analysis.zero_window","tcp.analysis.ack_rtt"];
const markers=fields.slice(3,8);
function packetRows(text){
 if(typeof text!=="string"||text.length>MAX_TEXT)throw Error("Packet export limit: 1,000,000 characters.");
 if(text.trimStart().startsWith("[")){
  let list;try{list=JSON.parse(text)}catch{throw Error("Invalid selected-field JSON.")}
  if(!Array.isArray(list)||list.length>MAX_ROWS)throw Error("Expected up to 10,000 selected-field packet rows.");
  return list.map(p=>{const l=p?._source?.layers;if(!l||typeof l!=="object"||Array.isArray(l))throw Error("Expected selected-field TShark JSON layers.");return l});
 }
 const rows=data.csv(text),header=rows.shift();
 if(!header||header.length>100||new Set(header).size!==header.length||!fields.every(f=>header.includes(f))||rows.length>MAX_ROWS)throw Error("Expected exact selected-field CSV headers and up to 10,000 rows.");
 return rows.map(r=>{if(r.length!==header.length)throw Error("Inconsistent CSV row width.");return Object.fromEntries(fields.map(f=>[f,r[header.indexOf(f)]]))});
}
const scalar=x=>Array.isArray(x)?x.length===1?x[0]:undefined:x;
function uint(x){x=scalar(x);return typeof x==="string"&&/^\d{1,10}$/.test(x)&&+x<=4294967295?+x:typeof x==="number"&&Number.isInteger(x)&&x>=0&&x<=4294967295?x:null}
function seconds(x){x=scalar(x);if(typeof x==="string"&&/^\d{1,8}(?:\.\d{1,9})?$/.test(x))x=+x;return typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=86400?x:null}
function marked(row,k){if(!Object.hasOwn(row,k))return false;const v=scalar(row[k]);return v===true||v===1||v==="1"||v==="true"||v==="True"?true:v===false||v===0||v==="0"||v==="false"||v===""?false:null}
function packets(text){
 const rows=packetRows(text),seen=new Set(),streams=new Map(),rtts=[],counts={rows:rows.length,tcpRows:0,nonTcpRows:0,invalidRows:0,duplicateFrames:0,suspectedRetransmissionRows:0,duplicateAckRows:0,zeroWindowRows:0,unknownMarkerRows:0};
 const byMarker=Object.fromEntries(markers.map(k=>[k,0]));
 let first=null,last=null;
 for(const row of rows){
  const frame=uint(row["frame.number"]),stream=uint(row["tcp.stream"]);
  if(frame===null||frame===0){counts.invalidRows++;continue}if(seen.has(frame)){counts.duplicateFrames++;continue}seen.add(frame);
  if(stream===null){const raw=row["tcp.stream"];if(raw===undefined||raw===""||Array.isArray(raw)&&raw.length===0)counts.nonTcpRows++;else counts.invalidRows++;continue}
  counts.tcpRows++;const time=seconds(row["frame.time_relative"]);if(time!==null){first=first===null?time:Math.min(first,time);last=last===null?time:Math.max(last,time)}
  const flags=markers.map(k=>marked(row,k));flags.forEach((v,i)=>{if(v===true)byMarker[markers[i]]++});if(flags.includes(null))counts.unknownMarkerRows++;
  const retrans=flags.slice(0,3).includes(true);if(retrans)counts.suspectedRetransmissionRows++;
  if(flags[3])counts.duplicateAckRows++;if(flags[4])counts.zeroWindowRows++;
  if(!streams.has(stream))streams.set(stream,{packets:0,retransmissionMarkers:0});const group=streams.get(stream);group.packets++;if(retrans)group.retransmissionMarkers++;
  const rtt=seconds(row["tcp.analysis.ack_rtt"]);if(rtt!==null)rtts.push(round(rtt*1000));
 }
 return {source:"Selected Wireshark/TShark packet export",counts,byMarker,distinctTcpStreams:streams.size,streamsWithRetransmissionMarkers:[...streams.values()].filter(s=>s.retransmissionMarkers>0).length,markedTcpRowPercent:counts.tcpRows?round(counts.suspectedRetransmissionRows/counts.tcpRows*100):null,observedTcpSpanSeconds:first===null?null:round(last-first),reportedAckRttMs:distribution(rtts),limitations:["Selected-field CSV or TShark JSON only; no pcap/pcapng, capture or native execution.","Markers are Wireshark's analysis observations; overlapping retransmission flags count once per unique frame. Unknown marker encodings are reported, not guessed.","The denominator is included unique TCP rows, not all transmitted packets. Capture selection, loss, offload and dissection settings affect observations; not a measured packet-loss rate.","Frame numbers, stream IDs, endpoints, payloads and arbitrary export strings are not returned. Aggregate evidence may still be confidential."]};
}
const api=Object.freeze({timeline,multi,packets,fields:Object.freeze(fields),MAX_TIMELINE});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxCaptureEvidence=api;
})(typeof window!=="undefined"?window:globalThis);
