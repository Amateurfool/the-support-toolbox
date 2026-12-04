"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel,L=M.LIMIT,R=typeof module!=="undefined"?require("./log-regex-runner.js"):root.toolboxLogRegexRunner,S=typeof module!=="undefined"?require("./log-specialist.js"):root.toolboxLogSpecialist;
const yieldTask=()=>new Promise(r=>setTimeout(r,0));
function cancelled(check){if(check?.())M.fail("CANCELLED")}
async function decode(blob,encoding,check,progress){
 if(!(blob instanceof Blob)||blob.size>L.file)M.fail("FILE_LIMIT");
 const first=new Uint8Array(await blob.slice(0,3).arrayBuffer());
 if((first[0]===255&&first[1]===254&&encoding!=="utf-16le")||(first[0]===254&&first[1]===255&&encoding!=="utf-16be")||(first[0]===239&&first[1]===187&&first[2]===191&&encoding!=="utf-8"))M.fail("ENCODING_MISMATCH");
 const decoder=new TextDecoder(encoding,{fatal:true}),parts=[];
 try{for(let pos=0;pos<blob.size;pos+=L.chunk){cancelled(check);const b=await blob.slice(pos,pos+L.chunk).arrayBuffer();cancelled(check);const s=decoder.decode(b,{stream:true});if(s.includes("\0"))M.fail("INVALID_TEXT");parts.push(s);progress?.(Math.min(pos+L.chunk,blob.size),blob.size);await yieldTask()}parts.push(decoder.decode())}catch(e){if(e instanceof Error&&e.message===e.code)throw e;M.fail("INVALID_ENCODING")}
 cancelled(check);return parts.join("");
}
function *lines(raw){let start=0,no=1;while(start<raw.length){let end=raw.indexOf("\n",start);if(end<0)end=raw.length;let contentEnd=end;if(raw[contentEnd-1]==="\r")contentEnd--;const value=raw.slice(start,contentEnd);if(value.length>L.line)M.fail("LINE_LIMIT");if(value.includes("\r"))M.fail("UNSUPPORTED_LINE_ENDING");yield {value,start,end:end<raw.length?end+1:end,line:no++};start=end<raw.length?end+1:end}}
const span=(a,b)=>({startLine:a.line,endLine:b.line,rawStart:a.start,rawEnd:b.end});
const tsPrefix=/^(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})?|\d{2}\/\d{2}\/\d{4}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})?)(?:[ \t]+|$)(.*)$/;
function application(s){const m=tsPrefix.exec(s);if(!m)return {fields:{message:s},status:"unparsed",issues:["UNRECOGNISED_LAYOUT"]};const p=/^(?:\[([A-Za-z]+)\]|([A-Za-z]+))(?=[ \t]|$)[ \t]*(.*)$/.exec(m[2]);const raw=p?.[1]||p?.[2];const known=raw&&M.severity(raw).normalised!=="UNKNOWN";return {fields:{timestamp:m[1],severity:known?raw:undefined,message:known?p[3]:m[2]},status:"recognised",issues:known?[]:["NO_EXPLICIT_SEVERITY"]}}
/* Strict bounded JSON lexical reader: Map objects; numbers retain exact lexemes. */
function jsonReader(s){
 let i=0,nodes=0;const ws=()=>{while(i<s.length&&/[ \t\r\n]/.test(s[i]))i++};
 function string(){const start=i++;while(i<s.length){const ch=s[i++];if(ch==="\\"){if(i>=s.length)M.fail("MALFORMED_JSON");i++;continue}if(ch==='"'){let v;try{v=JSON.parse(s.slice(start,i))}catch{M.fail("MALFORMED_JSON")}M.text(v,L.record);return v}}M.fail("MALFORMED_JSON")}
 function value(depth){if(depth>L.depth||++nodes>200000)M.fail("JSON_COMPLEXITY");ws();const c=s[i];if(c==='"')return {type:"string",value:string()};
 if(c==="{"){i++;ws();const o=new Map();if(s[i]==="}"){i++;return {type:"object",value:o}}while(true){ws();if(s[i]!=='"')M.fail("MALFORMED_JSON");const key=string();if(o.has(key))M.fail("DUPLICATE_JSON_KEY");if(o.size>=L.fields)M.fail("FIELD_COUNT_LIMIT");ws();if(s[i++]!==":")M.fail("MALFORMED_JSON");o.set(key,value(depth+1));ws();const sep=s[i++];if(sep==="}")break;if(sep!==",")M.fail("MALFORMED_JSON")}return {type:"object",value:o}}
 if(c==="["){i++;ws();const a=[];if(s[i]==="]"){i++;return {type:"array",value:a}}while(true){if(a.length>=L.events)M.fail("EVENT_LIMIT");ws();const start=i,v=value(depth+1);a.push({node:v,start,end:i});ws();const sep=s[i++];if(sep==="]")break;if(sep!==",")M.fail("MALFORMED_JSON")}return {type:"array",value:a}}
 for(const k of ["true","false","null"])if(s.startsWith(k,i)){i+=k.length;return {type:k,value:null}}
 const m=/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;m.lastIndex=i;const q=m.exec(s);if(!q)M.fail("MALFORMED_JSON");i=m.lastIndex;return {type:"number",value:q[0]}}
 const v=value(0);ws();if(i!==s.length)M.fail("MALFORMED_JSON");return v;
}
function mapped(node,opts){if(node.type!=="object")M.fail("EXPECTED_OBJECT");const f=Object.create(null),issues=[];for(const k of Object.keys(opts.mapping)){const v=node.value.get(opts.mapping[k]);if(!v||v.type==="null")continue;if(v.type==="string"||v.type==="number")f[k]=v.value;else issues.push("UNSUPPORTED_FIELD_TYPE")}return {fields:f,status:"recognised",issues}}
/* Strict CSV state machine. Raw spans include record terminators. */
function *csv(raw,delimiter){
 let row=[],field="",state="start",start=0,line=1,firstLine=1,physical=0;
 function fieldEnd(){if(row.length>=L.fields)M.fail("FIELD_COUNT_LIMIT");row.push(field);field="";state="start"}
 for(let i=0;i<raw.length;i++){const c=raw[i];if(++physical>L.line+2)M.fail("LINE_LIMIT");if(i-start>=L.record)M.fail("RECORD_LIMIT");
 if(c==="\r"&&raw[i+1]!=="\n")M.fail("UNSUPPORTED_LINE_ENDING");
 if(state==="quoted"){if(c==='"'){if(raw[i+1]==='"'){field+='"';i++;physical++}else state="closed"}else{field+=c;if(c==="\n"){line++;physical=0}}continue}
 if(c===delimiter){fieldEnd();continue}
 if(c==="\n"||c==="\r"){if(c==="\r")i++;fieldEnd();yield {row,start,end:i+1,startLine:firstLine,endLine:line};row=[];line++;firstLine=line;start=i+1;physical=0;continue}
 if(state==="closed")M.fail("MALFORMED_CSV");
 if(c==='"'){if(state!=="start")M.fail("MALFORMED_CSV");state="quoted"}else{field+=c;state="bare"}
 }
 if(state==="quoted")M.fail("MALFORMED_CSV");if(start<raw.length){fieldEnd();yield {row,start,end:raw.length,startLine:firstLine,endLine:line}}
}
async function parse(raw,source,opts,check,remaining=L.events){
 M.text(raw,L.file*2);const events=[],counts={recognised:0,partial:0,unparsed:0,malformed:0,metadataLines:0,physicalLines:0};
 let steps=0;function add(loc,rec){if(events.length>=remaining)M.fail("EVENT_LIMIT");if(loc.rawEnd-loc.rawStart>L.record)M.fail("RECORD_LIMIT");const e=M.makeEvent(source,events.length+1,loc,rec.fields,opts,rec.status,rec.issues,rec.details);events.push(e);counts[e.parseStatus]++}
 async function tick(){if(++steps%256===0){await yieldTask();cancelled(check)}}
 // Physical line limits apply to every profile, including structured files.
 for(const l of lines(raw)){counts.physicalLines=l.line;if(l.line%256===0){await yieldTask();cancelled(check)}}
 if(opts.profile==="windows-xml"){
 if(raw.length>L.document)M.fail("DOCUMENT_LIMIT");for(const x of S.xml(raw)){cancelled(check);add({startLine:null,endLine:null,rawStart:x.start,rawEnd:x.end},x.record);await tick()}
 }else if(S.profiles.includes(opts.profile)){
 const state={};for(const l of lines(raw)){cancelled(check);let r;
 if(opts.profile==="journal-json"){try{r=S.journal(jsonReader(l.value))}catch(e){r={fields:{},status:"malformed",issues:[e.code||"MALFORMED_JSON"]}}}else r=S.line(opts.profile,l.value,opts,state);
 if(r===null)counts.metadataLines++;else add(span(l,l),r);await tick()}
 }else if(opts.profile==="regex"){
 const records=[];let units=0;for(const l of lines(raw)){if(records.length>=remaining||(units+=l.value.length+1)>1000000)M.fail("REGEX_TOTAL_LIMIT");records.push(l)}
 const matches=await R.matchLines(records.map(l=>l.value),opts.regex,check);
 for(let i=0;i<records.length;i++){const row=matches[i],fields=Object.create(null),issues=[];if(row===null){add(span(records[i],records[i]),{fields:{message:records[i].value},status:"unparsed",issues:["REGEX_NO_MATCH"]});continue}
 for(const k of Object.keys(opts.regex.captures)){const index=opts.regex.captures[k]-1;if(index>=row.length)M.fail("REGEX_CAPTURE_MAPPING");if(row[index]!==null)fields[k]=row[index];else issues.push("MISSING_CAPTURE")}
 add(span(records[i],records[i]),{fields,status:"recognised",issues});await tick()}
 }else if(opts.profile==="json-array"){
 if(raw.length>L.document)M.fail("DOCUMENT_LIMIT");const tree=jsonReader(raw);if(tree.type!=="array")M.fail("EXPECTED_ARRAY");
 for(const e of tree.value){cancelled(check);add({startLine:null,endLine:null,rawStart:e.start,rawEnd:e.end},mapped(e.node,opts));await tick()}
 }else if(["csv","tsv","delimited"].includes(opts.profile)){
 let header=null;for(const r of csv(raw,opts.delimiter)){cancelled(check);if(!header){header=r.row;if(header.some(x=>!x||x.length>256)||new Set(header).size!==header.length)M.fail("INVALID_HEADER");counts.metadataLines=r.endLine-r.startLine+1;continue}
 const loc={startLine:r.startLine,endLine:r.endLine,rawStart:r.start,rawEnd:r.end};if(r.row.length!==header.length)add(loc,{fields:{},status:"malformed",issues:["ROW_WIDTH"]});else{const node={type:"object",value:new Map(header.map((k,i)=>[k,{type:"string",value:r.row[i]}]))};add(loc,mapped(node,opts))}await tick()}
 }else{
 let pending=null;function flush(){if(!pending)return;add(span(pending.first,pending.last),pending.rec);pending=null}
 for(const l of lines(raw)){cancelled(check);const v=l.value;
 if(opts.profile==="jsonl"){let rec;try{rec=mapped(jsonReader(v),opts)}catch(e){rec={fields:{},status:"malformed",issues:[e.code||"MALFORMED_JSON"]}}add(span(l,l),rec)}
 else if(opts.profile==="application-text"){
 if(opts.multiline==="indent"&&/^[ \t]/.test(v)&&pending?.rec.status==="recognised"){if(l.end-pending.first.start>L.record)M.fail("RECORD_LIMIT");pending.last=l;pending.rec.fields.message+="\n"+v}
 else{flush();pending={first:l,last:l,rec:application(v)}}}
 else add(span(l,l),{fields:{message:v},status:"unparsed",issues:[]});await tick()}
 flush();
 }
 cancelled(check);return {events,counts};
}
async function read(blob,source,opts,check,progress,remaining){if(["json-array","windows-xml"].includes(opts.profile)&&blob.size>L.document)M.fail("DOCUMENT_LIMIT");const raw=await decode(blob,opts.encoding,check,progress);const result=await parse(raw,source,opts,check,remaining);return {raw,...result}}
async function inspect(blob,encoding,check){
 if(!(blob instanceof Blob)||blob.size>L.file)M.fail("FILE_LIMIT");
 if(!["utf-8","utf-16le","utf-16be"].includes(encoding))M.fail("UNSUPPORTED_ENCODING");
 const size=Math.min(blob.size,262144),bytes=new Uint8Array(await blob.slice(0,size).arrayBuffer());
 cancelled(check);
 if((bytes[0]===255&&bytes[1]===254&&encoding!=="utf-16le")||(bytes[0]===254&&bytes[1]===255&&encoding!=="utf-16be")||(bytes[0]===239&&bytes[1]===187&&bytes[2]===191&&encoding!=="utf-8"))M.fail("ENCODING_MISMATCH");
 let sample;try{sample=new TextDecoder(encoding,{fatal:true}).decode(bytes,{stream:size<blob.size})}catch{M.fail("INVALID_ENCODING")}
 if(sample.includes("\0"))M.fail("INVALID_TEXT");
 if(size<blob.size)sample=sample.slice(0,sample.lastIndexOf("\n")+1);
 let physical=0,nonblank=0,applicationLines=0,jsonObjects=0,commaLines=0,tabLines=0;
 for(const l of lines(sample)){if(physical>=200)break;physical++;if(!l.value.trim())continue;nonblank++;if(application(l.value).status==="recognised")applicationLines++;try{if(jsonReader(l.value).type==="object")jsonObjects++}catch{}if(l.value.includes(","))commaLines++;if(l.value.includes("\t"))tabLines++}
 const candidates=[{profile:"plain",matched:nonblank,reason:"TEXT_LINES"}];
 if(applicationLines)candidates.push({profile:"application-text",matched:applicationLines,reason:"TIMESTAMP_PREFIX"});
 if(jsonObjects)candidates.push({profile:"jsonl",matched:jsonObjects,reason:"JSON_OBJECT_LINES"});
 if(commaLines)candidates.push({profile:"csv",matched:commaLines,reason:"COMMA_PRESENT_NOT_VALIDATED"});
 if(tabLines)candidates.push({profile:"tsv",matched:tabLines,reason:"TAB_PRESENT_NOT_VALIDATED"});
 if(sample.trimStart().startsWith("["))candidates.push({profile:"json-array",matched:null,reason:"ARRAY_PREFIX_NOT_VALIDATED"});
 return {sampleBytes:size,physicalLines:physical,nonblank,candidates,sampleLimited:size<blob.size||physical>=200,requiresSelection:true};
}
const api=Object.freeze({decode,parse,read,jsonReader,csv,application,inspect});
if(typeof module!=="undefined")module.exports=api;else root.toolboxLogParser=api;
})(globalThis);
