"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./api-model.js"):root.toolboxApiModel,r=node?require("./api-request.js"):root.toolboxApiRequest;
const {limits,fail,fields,scalarText,bytes,parseJSON,own,equal}=m;
const safeHeaders=new Set(["content-type","content-length","content-encoding","cache-control","retry-after","allow","vary","accept","date","expires","last-modified"]);
const token=/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
function responseHeaders(input){
 if(!Array.isArray(input)||input.length>limits.headers)fail("HEADER_LIMIT");
 const selected=Object.create(null),presence=Object.create(null);let size=0,other=0,sensitive=0;
 for(const p of input){
  if(!Array.isArray(p)||p.length!==2)fail("HEADER_PAIR_REQUIRED");
  const [name,value]=p;scalarText(name,limits.headerNameUnits);scalarText(value,limits.headerValueUnits);
  if(!token.test(name)||!/^[\x20-\x7e]*$/.test(value))fail("INVALID_HEADER");
  size+=name.length+value.length;if(size>limits.bodyBytes)fail("HEADER_LIMIT");
  const k=name.toLowerCase();
  if(r.secret(k)){sensitive++;continue}
  if(!safeHeaders.has(k)){other++;if(["link","location","www-authenticate","x-ratelimit-limit","x-ratelimit-remaining","x-ratelimit-reset","ratelimit-limit","ratelimit-remaining","ratelimit-reset"].includes(k))presence[k]=(presence[k]||0)+1;continue}
  (selected[k]||(selected[k]=[])).push(value);
 }
 return {selected,presence,sensitiveHeaderCount:sensitive,otherHeaderCount:other};
}
function statusValue(s){if(s===null)return null;if(!Number.isInteger(s)||s<100||s>599)fail("INVALID_STATUS");return s}
function response(input){
 fields(input,["status","headers","bodyKind","bodyText","origin","reportedTiming"]);
 const status=statusValue(input.status),h=responseHeaders(input.headers);
 if(!["none","text","json","xml"].includes(input.bodyKind)||!["manual","imported","synthetic"].includes(input.origin))fail("UNSUPPORTED_RESPONSE");
 const size=bytes(input.bodyText,limits.documentBytes);
 if(input.bodyKind==="none"&&size)fail("UNEXPECTED_BODY");
 let json=null;
 if(input.bodyKind==="json")json=parseJSON(input.bodyText);
 if(input.reportedTiming!==undefined&&input.reportedTiming!==null){
  fields(input.reportedTiming,["milliseconds","basis"]);const t=input.reportedTiming;
  if(typeof t.milliseconds!=="number"||!Number.isFinite(t.milliseconds)||t.milliseconds<0||t.milliseconds>86400000||!["reported-total","reported-server","reported-other"].includes(t.basis))fail("INVALID_REPORTED_TIMING");
 }
 return {status,h,size,json,bodyKind:input.bodyKind,bodyText:input.bodyText,origin:input.origin,reportedTiming:input.reportedTiming||null};
}
function summary(input){
 const a=response(input);return {status:a.status,origin:a.origin,headerNames:Object.keys(a.h.selected),headerCounts:Object.fromEntries(Object.entries(a.h.selected).map(([k,v])=>[k,v.length])),headerPresence:a.h.presence,sensitiveHeaderCount:a.h.sensitiveHeaderCount,otherHeaderCount:a.h.otherHeaderCount,bodyKind:a.bodyKind,bodyBytes:a.size,jsonRoot:a.json?.kind||null,reportedTiming:a.reportedTiming,limitations:["Imported or user-reported evidence; no live server verification.","Header values and payload excluded from summary; XML syntax not assessed by this view."]};
}
function view(input,reveal=false){
 const a=response(input),report=summary(input);
 if(typeof reveal!=="boolean")fail("INVALID_PREVIEW_CHOICE");
 if(!reveal)return {report,preview:null};
 function mask(n){
  if(n.kind==="object"){const out=Object.create(null);for(const k of Object.keys(n.value)){out[k]=r.secret(k)?{kind:"string",value:"[redacted]"}:mask(n.value[k])}return {kind:"object",value:out}}
  if(n.kind==="array")return {kind:"array",value:n.value.map(mask)};
  return n;
 }
 const body=a.json?m.stringify(mask(a.json)):a.bodyText;
 const bodyPreview=body.length>limits.fieldUnits?body.slice(0,limits.fieldUnits):body;
 const headerPreview=Object.entries(a.h.selected).map(([name,values])=>({name,values:values.map(v=>v.length>512?v.slice(0,512)+" [preview truncated]":v)}));
 const preview={body:bodyPreview,bodyTruncated:body.length>bodyPreview.length,headers:headerPreview,limitations:["Explicit local preview only. Known sensitive JSON field values masked heuristically; text and XML may still expose secrets. Preview is not included in the report."]};
 if(new TextEncoder().encode(JSON.stringify(preview)).length>limits.pageBytes)fail("PREVIEW_OUTPUT_LIMIT");
 return {report,preview};
}
function compare(aInput,bInput){
 const a=response(aInput),b=response(bInput);let count=0;const differences=[];
 const add=(path,kind)=>{if(++count>limits.differences)fail("DIFFERENCE_LIMIT");differences.push({path,kind})};
 const escape=k=>r.secret(k)?"[sensitive-field]":k.length>128?"[long-field]":k;
 const walk=(x,y,path)=>{
  if(x===undefined||y===undefined){add(path,x===undefined?"added":"removed");return}
  if(x.kind!==y.kind){add(path,"type-changed");return}
  if(x.kind==="object"){const keys=new Set([...Object.keys(x.value),...Object.keys(y.value)]);for(const k of keys)walk(own(x.value,k)?x.value[k]:undefined,own(y.value,k)?y.value[k]:undefined,[...path,escape(k)]);return}
  if(x.kind==="array"){for(let i=0;i<Math.max(x.value.length,y.value.length);i++)walk(x.value[i],y.value[i],[...path,i]);return}
  if(!equal(x,y))add(path,"value-changed");
 };
 if(a.json&&b.json)walk(a.json,b.json,[]);
 let text=null;
 if(!a.json&&!b.json&&a.bodyKind===b.bodyKind&&["text","xml"].includes(a.bodyKind)){
  const x=a.bodyText.split(/\r\n|\n|\r/),y=b.bodyText.split(/\r\n|\n|\r/);
  if(x.length+y.length>20000)fail("TEXT_LINE_LIMIT");
  let unequal=0;for(let i=0;i<Math.max(x.length,y.length);i++)if(x[i]!==y[i])unequal++;
  text={linesA:x.length,linesB:y.length,unequalPositions:unequal,exactTextEqual:a.bodyText===b.bodyText};
 }
 const headerChanges=[];for(const k of new Set([...Object.keys(a.h.selected),...Object.keys(b.h.selected)])){
  if(JSON.stringify(a.h.selected[k]||[])!==JSON.stringify(b.h.selected[k]||[]))headerChanges.push(k);
 }
 const result={status:{a:a.status,b:b.status,changed:a.status!==b.status},bodyKinds:[a.bodyKind,b.bodyKind],selectedHeaderChanges:headerChanges,bodyBytes:[a.size,b.size],differences,text,limitations:["Selected header comparison only; no raw values in output.","JSON arrays ordered; numbers compared exactly within supported bounds.","Text line positions are not alignment or XML semantic equivalence. Sensitive field names masked heuristically; review before sharing."]};
 if(new TextEncoder().encode(JSON.stringify(result)).length>limits.pageBytes)fail("DIFFERENCE_OUTPUT_LIMIT");
 return result;
}
function errorInspector(input){
 const a=response(input);if(!a.json||a.json.kind!=="object")fail("JSON_OBJECT_REQUIRED");
 const v=a.json.value,types=Object.create(null);
 for(const k of ["type","title","status","detail","instance","code","error","message","correlationId","requestId","traceId"])if(own(v,k))types[k]=v[k].kind;
 const status=v.status?.kind==="number"&&/^[1-5][0-9]{2}$/.test(v.status.value)?Number(v.status.value):null;
 return {httpStatus:a.status,reportedBodyStatus:status,selectedFieldTypes:types,statusMismatch:a.status!==null&&status!==null&&a.status!==status,limitations:["Sensitive error details and identifiers withheld; field presence does not establish provider-specific semantics."]};
}
function integerString(s,max=1000000000){if(typeof s!=="string"||!/^(?:0|[1-9][0-9]{0,9})$/.test(s)||Number(s)>max)fail("UNSUPPORTED_INTEGER");return Number(s)}
function pagination(input){
 fields(input,["page","offset","limit","total","cursor","link"]);
 const out={};
 for(const k of ["page","offset","limit","total"]){const v=input[k];out[k]=v===null||v===undefined?null:integerString(v)}
 if(input.cursor!==null&&input.cursor!==undefined)scalarText(input.cursor,8192);
 out.cursorPresent=typeof input.cursor==="string"&&input.cursor.length>0;
 const link=input.link===undefined||input.link===null?"":input.link;scalarText(link,8192);if(/[\x00-\x1f\x7f]/.test(link))fail("INVALID_LINK");
 // Restricted Link syntax. Never emit destinations or follow them.
 const rels=[];if(link){
  let left=link;
  while(left){const match=/^\s*<([^<>]*)>\s*;\s*rel\s*=\s*(?:"([A-Za-z0-9 -]+)"|([A-Za-z0-9-]+))\s*(,|$)/i.exec(left);
   if(!match||!match[1]||rels.length>=100)fail("UNSUPPORTED_LINK_PROFILE");
   for(const rel of (match[2]||match[3]).split(/ +/)){if(!rel||rels.length>=100)fail("UNSUPPORTED_LINK_PROFILE");rels.push(rel.toLowerCase())}
   left=left.slice(match[0].length);if(match[4]===","&&!left.trim())fail("INVALID_LINK");
  }
 }
 out.relations=rels;out.limitations=["Cursor and Link destinations are withheld; no traversal or completeness inference."];return out;
}
function strictUtc(s){if(typeof s!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s))fail("EXPLICIT_UTC_REQUIRED");const n=Date.parse(s);if(!Number.isFinite(n)||new Date(n).toISOString()!==s.slice(0,-1)+".000Z")fail("INVALID_UTC");return n}
function retry(input){
 fields(input,["status","retryAfter","referenceUtc","quotaLimit","quotaRemaining"]);
 const status=statusValue(input.status);const raw=input.retryAfter===undefined||input.retryAfter===null?"":input.retryAfter;scalarText(raw,128);
 let interpretation=null;
 if(raw){
  const v=raw;
  if(/^[0-9]+$/.test(v)){if(v.length>10||Number(v)>1000000000)fail("RETRY_LIMIT");interpretation={kind:"delay-seconds",seconds:Number(v)}}
  else{
   if(!/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d\d:\d\d:\d\d GMT$/.test(v))fail("UNSUPPORTED_HTTP_DATE");
   const n=Date.parse(v);if(!Number.isFinite(n)||new Date(n).toUTCString()!==v)fail("INVALID_HTTP_DATE");
   const seconds=(n-strictUtc(input.referenceUtc))/1000;
   interpretation={kind:"http-date",secondsFromReference:seconds,elapsed:seconds<0};
  }
 }
 const quotas={};for(const k of ["quotaLimit","quotaRemaining"])quotas[k]=input[k]===null||input[k]===undefined?null:integerString(input[k]);
 return {status,interpretation,reportedQuotas:quotas,limitations:["User-supplied quota semantics; not an actual rate-limit measurement.","No retry scheduled or retry-safety determination."]};
}
function contentType(input){
 fields(input,["value","bodyKind","bodyText"]);scalarText(input.value,8192);if(/[\x00-\x1f\x7f]/.test(input.value))fail("INVALID_MEDIA_TYPE_CONTROL");
 const match=/^([A-Za-z0-9!#$%&'*+.^_~-]+)\/([A-Za-z0-9!#$%&'*+.^_~-]+)((?:\s*;\s*[A-Za-z0-9!#$%&'*+.^_~-]+\s*=\s*(?:"[A-Za-z0-9._ -]+"|[A-Za-z0-9._-]+))*)$/.exec(input.value);
 if(!match)fail("UNSUPPORTED_MEDIA_TYPE");
 const media=(match[1]+"/"+match[2]).toLowerCase();const params=Object.create(null);
 for(const p of match[3].matchAll(/;\s*([A-Za-z0-9!#$%&'*+.^_~-]+)\s*=\s*(?:"([A-Za-z0-9._ -]+)"|([A-Za-z0-9._-]+))/g)){const k=p[1].toLowerCase();if(own(params,k))fail("DUPLICATE_MEDIA_PARAMETER");params[k]=p[2]||p[3]}
 if(!["none","text","json","xml"].includes(input.bodyKind))fail("UNSUPPORTED_BODY");bytes(input.bodyText,limits.documentBytes);
 let syntax="not-assessed";if(input.bodyKind==="json"){parseJSON(input.bodyText);syntax="supported-json-syntax"}
 if(input.bodyKind==="none"&&input.bodyText)fail("UNEXPECTED_BODY");
 const expected=media==="application/json"||media.endsWith("+json")?"json":media==="application/xml"||media==="text/xml"||media.endsWith("+xml")?"xml":media.startsWith("text/")?"text":null;
 return {media,parameterNames:Object.keys(params),charset:params.charset||null,declaredBodyKind:input.bodyKind,expectedBodyKind:expected,consistent:expected===null?null:expected===input.bodyKind,syntax,limitations:["Declared media type and selected syntax only; no MIME sniffing or security guarantee."]};
}
const api=Object.freeze({responseHeaders,statusValue,response,summary,view,compare,errorInspector,pagination,retry,contentType});
if(node)module.exports=api;else root.toolboxApiResponse=api;
})(typeof self!=="undefined"?self:globalThis);
