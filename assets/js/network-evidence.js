"use strict";
(function(root){
const MAX_CHARS=5*1024*1024, MAX_ENTRIES=10000;
const phases=["blocked","dns","connect","ssl","wait","receive","duration"];
const ms=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=86400000?v:null;
const flag=v=>v===true;
function stats(values){
 const a=values.filter(x=>x!==null).sort((a,b)=>a-b);
 return {samples:a.length,medianMs:a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:null,maxMs:a.length?a[a.length-1]:null};
}
function analyseHar(text){
 if(typeof text!=="string"||text.length>MAX_CHARS)throw Error("HAR text exceeds supported size or is invalid.");
 let data;try{data=JSON.parse(text)}catch{throw Error("Invalid HAR JSON.")}
 const entries=data?.log?.entries;
 if(!Array.isArray(entries)||entries.length>MAX_ENTRIES)throw Error("HAR entries missing or limit exceeded.");
 const counts={total:entries.length,invalid:0,success:0,httpError:0,noStatus:0,otherStatus:0,timeouts:0,cacheMarked:0,serviceWorkerMarked:0};
 const values=Object.fromEntries(phases.map(k=>[k,[]]));
 for(const e of entries){
  if(!e||typeof e!=="object"||Array.isArray(e)||typeof e.request?.url!=="string"||!e.response||typeof e.response!=="object"||Array.isArray(e.response)){counts.invalid++;continue;}
  let url;try{url=new URL(e.request.url)}catch{counts.invalid++;continue;}
  if(!["http:","https:"].includes(url.protocol)){counts.invalid++;continue;}
  const r=e.response,s=r.status;
  if(Number.isInteger(s)&&s>=200&&s<300)counts.success++;
  else if(Number.isInteger(s)&&s>=400&&s<=599)counts.httpError++;
  else if(!Number.isInteger(s)||s<100||s>599)counts.noStatus++;
  else counts.otherStatus++;
  if(e._error==="net::ERR_CONNECTION_TIMED_OUT"||e._error==="ERR_CONNECTION_TIMED_OUT"||r._error==="net::ERR_CONNECTION_TIMED_OUT"||r._error==="ERR_CONNECTION_TIMED_OUT")counts.timeouts++;
  if([e._fromCache,e._fromDiskCache,e._fromMemoryCache,r._fromCache,r._fromDiskCache,r._fromMemoryCache].some(flag))counts.cacheMarked++;
  if([e._fetchedViaServiceWorker,r._fetchedViaServiceWorker].some(flag))counts.serviceWorkerMarked++;
  for(const k of phases)values[k].push(ms(k==="duration"?e.time:e.timings?.[k]));
 }
 return {schema:"toolbox-har-aggregate-v1",source:"Imported HAR",counts,timings:Object.fromEntries(phases.map(k=>[k,stats(values[k])])),limitations:["Timing values are reported by the capture, not measured by the Toolbox.","Missing or negative timings are excluded; absence of a cache or service-worker marker is not proof of a direct connection.","Counts are not a diagnosis; compare equivalent targets, devices and capture conditions."]};
}
// Comparisons are descriptive, not diagnosis. The caller must confirm comparable capture conditions.
const difference=(a,b)=>a===null||b===null?null:Number((a-b).toFixed(3));
function comparison(roles,confirmed){
 const rate=(h,key)=>{const n=h? h.counts.total-h.counts.invalid:0;return n>0?Number((100*h.counts[key]/n).toFixed(2)):null};
 const values=roles.map(r=>({observedSeconds:r.observedSeconds,validEntries:r.har?r.har.counts.total-r.har.counts.invalid:null,httpErrorPercent:rate(r.har,"httpError"),noStatusPercent:rate(r.har,"noStatus"),explicitTimeoutPercent:rate(r.har,"timeouts"),medianMs:Object.fromEntries(phases.map(p=>[p,r.har?.timings[p]?.medianMs??null]))}));
 const a=values[0];
 const deltas=confirmed===true?values.slice(1).map((b,i)=>({againstRole:i+1,affectedMinusOtherSeconds:difference(a.observedSeconds,b.observedSeconds),affectedMinusOtherMedianMs:Object.fromEntries(phases.map(p=>[p,difference(a.medianMs[p],b.medianMs[p])]))})):null;
 return {confirmedComparable:confirmed===true,values,deltas,limitations:["Percentages use valid HTTP(S) HAR entries, not total site requests; markers can overlap.","Differences compare sample medians, not matched requests; timing phases may overlap. Positive differences mean higher affected values.","Comparability is an engineer observation, not verified by the Toolbox."]};
}
// Selected English Test-NetConnection display fields only, no host identifiers.
function windowsConnection(text){
 if(typeof text!=="string"||text.length>20000)throw Error("Windows evidence limit: 20,000 characters.");
 if(!text.trim())return null;
 const known=["ComputerName","RemotePort","TcpTestSucceeded","PingSucceeded","PingReplyDetails (RTT)"];
 const values=Object.create(null);
 for(const l of text.split(/\r?\n/)){
  const m=l.trim().match(/^([^:]+?)\s*:\s*(.*)$/);if(!m||!known.includes(m[1]))continue;
  if(Object.hasOwn(values,m[1]))throw Error("Duplicate selected fields; paste one result per role.");
  values[m[1]]=m[2];
 }
 const flag=k=>{const v=values[k];return v==="True"?true:v==="False"?false:null};
 const port=values.RemotePort,remotePort=typeof port==="string"&&/^\d{1,5}$/.test(port)&&+port>=1&&+port<=65535?+port:null;
 const raw=values["PingReplyDetails (RTT)"],rtt=typeof raw==="string"&&/^\d{1,8}(?:\.\d{1,3})?\s*ms$/i.test(raw)&&parseFloat(raw)<=86400000?parseFloat(raw):null;
 const tcp=flag("TcpTestSucceeded"),ping=flag("PingSucceeded");
 if(tcp===null&&ping===null)throw Error("No supported success indicator found.");
 return {remotePort,tcpTestSucceeded:tcp,pingSucceeded:ping,pingReplyRttMs:ping===true?rtt:null};
}
const api=Object.freeze({windowsConnection,analyseHar,comparison,MAX_CHARS,MAX_ENTRIES});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxNetworkEvidence=api;
})(typeof globalThis==="object"?globalThis:this);
