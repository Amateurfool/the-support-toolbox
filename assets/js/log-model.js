"use strict";
(function(root){
const LIMIT=Object.freeze({file:5*1048576,total:15*1048576,sources:5,events:30000,chunk:65536,line:65536,record:262144,document:2*1048576,depth:50,fields:64,field:4096,id:256,page:200,reply:262144});
const levels=Object.freeze(["FATAL","CRITICAL","ERROR","WARN","INFO","DEBUG","TRACE","UNKNOWN"]);
const profiles=Object.freeze(["plain","application-text","jsonl","json-array","csv","tsv","delimited","regex","apache-access","nginx-access","apache-error","nginx-error","iis-w3c","windows-xml","sql-error","syslog-5424","syslog-3164","journal-json","journal-text"]);
const fail=code=>{const e=new Error(code);e.code=code;throw e};
const own=(o,k)=>Object.hasOwn(o,k);
function text(v,max){if(typeof v!=="string"||v.length>max||v.includes("\0")||/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(v))fail("INVALID_TEXT");return v}
function offset(s){if(s==="Z")return 0;const m=/^([+-])(\d{2}):(\d{2})$/.exec(s||"");if(!m||+m[2]>14||+m[3]>59||(+m[2]===14&&+m[3]!==0)||s==="-00:00")return null;return (m[1]==="-"?-1:1)*(+m[2]*60 + +m[3])}
function unknown(raw){return {raw,epochMs:null,subMsNs:null,precision:null,basis:"unknown"}}
function timestamp(raw,options={}){
 if(typeof raw!=="string"||raw.length>128)return unknown(null);
 if(options.epoch==="seconds"||options.epoch==="milliseconds"){
  const m=/^(-?)(\d{1,16})(?:\.(\d{1,9}))?$/.exec(raw);if(!m)return unknown(raw);
  const fraction=m[3]||"",unit=options.epoch==="seconds"?1000000000n:1000000n,places=options.epoch==="seconds"?9:6;
  if(fraction.length>places)return unknown(raw);
  let ns=(BigInt(m[2])*unit+BigInt(fraction.padEnd(places,"0")||"0"))*(m[1]?-1n:1n);
  let ms=ns/1000000n,rem=ns%1000000n;if(rem<0n){ms--;rem+=1000000n}
  if(ms< -8640000000000000n||ms>8640000000000000n)return unknown(raw);
  return {raw,epochMs:Number(ms),subMsNs:Number(rem),precision:fraction.length,basis:"epoch-"+options.epoch};
 }
 let m=/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})?$/.exec(raw);
 if(!m&&["DMY","MDY"].includes(options.dateOrder)){
  const q=/^(\d{2})\/(\d{2})\/(\d{4})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})?$/.exec(raw);
  if(q)m=[q[0],q[3],options.dateOrder==="DMY"?q[2]:q[1],options.dateOrder==="DMY"?q[1]:q[2],q[4],q[5],q[6],q[7],q[8]];
 }
 if(!m)return unknown(raw);
 const [y,mo,d,h,mi,s]=m.slice(1,7).map(Number),f=m[7]||"",zone=m[8]||options.offset,off=offset(zone);
 if(y<1||mo<1||mo>12||d<1||d>31||h>23||mi>59||s>59||off===null)return unknown(raw);
 const dt=new Date(0);dt.setUTCFullYear(y,mo-1,d);dt.setUTCHours(h,mi,s,0);
 if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return unknown(raw);
 const nanos=Number(f.padEnd(9,"0")),epochMs=dt.getTime()-off*60000+Math.floor(nanos/1000000);
 return {raw,epochMs,subMsNs:nanos%1000000,precision:f.length,basis:m[8]?"explicit-offset":"selected-offset"};
}
function severity(raw){const s=typeof raw==="string"?raw.toUpperCase():"";const alias={WARNING:"WARN",INFORMATION:"INFO",ERR:"ERROR"};const n=own(alias,s)?alias[s]:s;return {raw:typeof raw==="string"&&raw.length<=64?raw:null,normalised:levels.includes(n)?n:"UNKNOWN"}}
const keys=Object.freeze(["timestamp","severity","message","component","code","request","trace","correlation","transaction","duration"]);
function options(o={}){
 if(!o||typeof o!=="object"||Array.isArray(o))fail("INVALID_OPTIONS");
 const profile=o.profile;if(!profiles.includes(profile))fail("UNSUPPORTED_PROFILE");
 const encoding=o.encoding??"utf-8";if(!["utf-8","utf-16le","utf-16be"].includes(encoding))fail("UNSUPPORTED_ENCODING");
 const time={};if(o.offset!==undefined){if(offset(o.offset)===null)fail("INVALID_OFFSET");time.offset=o.offset}
 if(o.dateOrder!==undefined){if(!["DMY","MDY"].includes(o.dateOrder))fail("INVALID_DATE_ORDER");time.dateOrder=o.dateOrder}
 if(o.epoch!==undefined){if(!["seconds","milliseconds"].includes(o.epoch))fail("INVALID_EPOCH_UNIT");time.epoch=o.epoch}
 const mapping=Object.create(null);
 if(o.mapping!==undefined){if(!o.mapping||typeof o.mapping!=="object"||Array.isArray(o.mapping))fail("INVALID_MAPPING");for(const k of Object.keys(o.mapping)){if(!keys.includes(k))fail("INVALID_MAPPING");mapping[k]=text(o.mapping[k],256)}}
 const delimiter=profile==="csv"?",":profile==="tsv"?"\t":o.delimiter;
 if(profile==="delimited"&&(!["|",";",",","\t"].includes(delimiter)))fail("INVALID_DELIMITER");
 if(o.multiline!==undefined&&!["none","indent"].includes(o.multiline))fail("INVALID_CONTINUATION");
 const durationUnit=profile==="iis-w3c"?"ms":o.durationUnit??null;if(durationUnit!==null&&!["ns","us","ms","s"].includes(durationUnit))fail("INVALID_DURATION_UNIT");
 let regex=null;
 if(profile==="regex"){
  const a=o.regex;if(!a||typeof a!=="object"||Array.isArray(a)||typeof a.pattern!=="string"||a.pattern.length<1||a.pattern.length>512||typeof (a.flags??"")!=="string"||!/^(?:i?u?|u?i?)$/.test(a.flags??""))fail("INVALID_REGEX_CONFIG");
  const captures=Object.create(null);if(!a.captures||typeof a.captures!=="object"||Array.isArray(a.captures))fail("INVALID_REGEX_MAPPING");
  for(const k of Object.keys(a.captures)){if(!keys.includes(k)||!Number.isSafeInteger(a.captures[k])||a.captures[k]<1||a.captures[k]>32)fail("INVALID_REGEX_MAPPING");captures[k]=a.captures[k]}
  if(!Object.keys(captures).length)fail("INVALID_REGEX_MAPPING");regex={pattern:a.pattern,flags:a.flags??"",captures};
 }
 const year=o.year??null;if(year!==null&&(!Number.isInteger(year)||year<1||year>9999))fail("INVALID_YEAR");if(profile==="journal-json")time.epoch="seconds";return {profile,encoding,time,mapping,delimiter,multiline:o.multiline||"none",durationUnit,regex,year};
}
function project(v,max,issues,code){if(v===null||v===undefined)return null;if(typeof v!=="string"||v.length>max){issues.push(code);return null}return v}
function makeEvent(source,ordinal,span,fields,opts,status="recognised",issues=[],details={}){
 const t=timestamp(fields.timestamp,opts.time),sev=severity(fields.severity),ids=Object.create(null);
 for(const key of ["request","trace","correlation","transaction"]){const v=project(fields[key],LIMIT.id,issues,"IDENTIFIER_LIMIT");if(v!==null)ids[key]=v}
 let duration=null;if(fields.duration!==undefined&&fields.duration!==null){const raw=fields.duration,u=opts.durationUnit,factor={ns:1e-6,us:1e-3,ms:1,s:1000};if(typeof raw==="string"&&raw.length<=64&&/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(raw)&&u){const ms=Number(raw)*factor[u];if(Number.isFinite(ms)&&ms>=0)duration={value:raw,unit:u,milliseconds:ms}}if(!duration)issues.push("INVALID_DURATION")}
 if(fields.timestamp!==undefined&&fields.timestamp!==null&&t.epochMs===null)issues.push("UNKNOWN_TIME");
 if(fields.severity!==undefined&&fields.severity!==null&&sev.normalised==="UNKNOWN")issues.push("UNKNOWN_SEVERITY");
 const component=project(fields.component,LIMIT.field,issues,"FIELD_LIMIT"),code=project(fields.code,LIMIT.field,issues,"FIELD_LIMIT"),message=project(fields.message,LIMIT.field,issues,"MESSAGE_PREVIEW_LIMIT");
 const projected=Object.create(null);for(const k of ["status","method","path","bytes","sqlSeverity","state","facility","priority","level","channel"]){const v=project(details[k],LIMIT.field,issues,"DETAIL_LIMIT");if(v!==null)projected[k]=v}
 return {id:source.id+":"+source.parseRevision+":"+ordinal,sourceId:source.id,parseRevision:source.parseRevision,ordinal,...span,format:opts.profile,parserVersion:1,parseStatus:status==="recognised"&&issues.length?"partial":status,issues:[...new Set(issues)],time:t,severity:sev,message,component,code,ids,duration,details:projected,evidenceClass:source.kind};
}
const api=Object.freeze({LIMIT,levels,profiles,fail,text,offset,timestamp,severity,options,makeEvent,own});
if(typeof module!=="undefined")module.exports=api;else root.toolboxLogModel=api;
})(globalThis);
