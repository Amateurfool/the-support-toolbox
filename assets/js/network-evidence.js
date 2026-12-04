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
const api=Object.freeze({analyseHar,comparison,MAX_CHARS,MAX_ENTRIES});
if(typeof module==="object"&&module.exports)module.exports=api;else root.toolboxNetworkEvidence=api;
})(typeof globalThis==="object"?globalThis:this);
