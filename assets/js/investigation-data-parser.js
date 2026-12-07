"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const xml=node?require("./api-xml.js"):root.toolboxApiXML;
const {limits,fail,bytes,scalarText,cell,missing}=m;
const delimiters=[",","\t",";","|"];
const forbidden=new Set(["__proto__","constructor","prototype"]);
function decodeSource(input,encoding="utf-8"){
 if(!(input instanceof Uint8Array)||input.byteLength>limits.sourceBytes)fail("SOURCE_LIMIT");
 if(!["utf-8","utf-16le","utf-16be","windows-1252"].includes(encoding))fail("UNSUPPORTED_ENCODING");
 const bom=input[0]===239&&input[1]===187&&input[2]===191?"utf-8":input[0]===255&&input[1]===254?"utf-16le":input[0]===254&&input[1]===255?"utf-16be":null;
 if(bom&&bom!==encoding)fail("BOM_ENCODING_MISMATCH");
 if(encoding.startsWith("utf-16")&&input.byteLength%2)fail("INVALID_ENCODING");
 let text;try{if(encoding==="windows-1252"){
  // WHATWG Windows-1252 C1 mappings, including unchanged control slots.
  // Explicit mapping avoids divergent host TextDecoder implementations.
  const c1=[0x20ac,0x81,0x201a,0x192,0x201e,0x2026,0x2020,0x2021,0x2c6,0x2030,0x160,0x2039,0x152,0x8d,0x17d,0x8f,0x90,0x2018,0x2019,0x201c,0x201d,0x2022,0x2013,0x2014,0x2dc,0x2122,0x161,0x203a,0x153,0x9d,0x17e,0x178];
  const map=new Uint16Array(256);for(let b=0;b<256;b++)map[b]=b>=128&&b<=159?c1[b-128]:b;const chunks=[],codes=new Array(Math.min(8192,input.length));for(let i=0;i<input.length;i+=8192){const count=Math.min(8192,input.length-i);codes.length=count;for(let j=0;j<count;j++)codes[j]=map[input[i+j]];chunks.push(String.fromCharCode.apply(null,codes))}text=chunks.join("");
 }else text=new TextDecoder(encoding,{fatal:true}).decode(input)}catch{fail("INVALID_ENCODING")}
 scalarText(text,limits.decodedUnits);return {text,encoding,bom,byteLength:input.byteLength};
}
function checkText(text){
 bytes(text,limits.sourceBytes);
 let line=0;for(let i=0;i<text.length;i++){if(text[i]==="\r"||text[i]==="\n")line=0;else if(++line>limits.fieldUnits)fail("LINE_LIMIT")}
}
function columns(names){
 if(names.length>limits.columns)fail("COLUMN_LIMIT");
 const seen=new Set();return Object.freeze(names.map((label,i)=>{
 scalarText(label,limits.headerUnits);if(!label.trim()||seen.has(label)||forbidden.has(label))fail("INVALID_OR_DUPLICATE_HEADER");seen.add(label);
 return Object.freeze({id:"c"+(i+1),label});
 }));
}
function result(profile,cols,rows,extra={}){
 return Object.freeze({profile,columns:cols,rows:Object.freeze(rows),recordCount:rows.length,columnCount:cols.length,...extra});
}
function delimited(text,{delimiter=",",header=true}={}){
 checkText(text);if(!delimiters.includes(delimiter)||typeof header!=="boolean")fail("INVALID_DELIMITED_PROFILE");
 const raw=[],locators=[];let fields=[],value="",quoted=false,closed=false,line=1,start=1,started=false,fieldStart=true,total=0,width=null;
 function bad(code){try{fail(code)}catch(e){e.line=line;e.record=raw.length+1;throw e}}
 function pushField(){if(fields.length>=limits.columns)bad("COLUMN_LIMIT");fields.push(value);value="";closed=false;fieldStart=true;}
 function pushRow(){pushField();if(raw.length>=limits.rows+(header?1:0))bad("ROW_LIMIT");if(width===null)width=fields.length;else if(fields.length!==width)bad("IRREGULAR_RECORD_WIDTH");total+=fields.length;if(total>limits.cells+(header?limits.columns:0))bad("CELL_LIMIT");raw.push(fields);locators.push({lineStart:start,lineEnd:line});fields=[];started=false;}
 function append(ch){if(value.length+ch.length>limits.fieldUnits)bad("FIELD_LIMIT");value+=ch;fieldStart=false;}
 for(let i=0;i<text.length;i++){
  const ch=text[i],newline=ch==="\r"||ch==="\n",eol=newline?(ch==="\r"&&text[i+1]==="\n"?"\r\n":ch):null;
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){append('"');i++}else{quoted=false;closed=true}}else if(newline){append(eol);i+=eol.length-1;line++}else append(ch);continue}
  if(ch===delimiter){pushField();started=true;continue}
  if(newline){pushRow();i+=eol.length-1;line++;start=line;continue}
  if(closed)bad("TRAILING_QUOTED_FIELD_CONTENT");
  if(ch==='"'){if(!fieldStart)bad("UNEXPECTED_QUOTE");quoted=true;started=true;fieldStart=false;continue}
  append(ch);started=true;
 }
 if(quoted)bad("UNCLOSED_QUOTE");
 if(started||fields.length||closed||value.length)pushRow();
 if(!raw.length)bad("EMPTY_DATASET");
 let cols;try{cols=columns(header?raw[0]:raw[0].map((_,i)=>"Column "+(i+1)))}catch(e){e.line=1;e.record=1;throw e}
 const offset=header?1:0;
 const rows=raw.slice(offset).map((r,i)=>Object.freeze({ordinal:i+1,locator:Object.freeze(locators[i+offset]),cells:Object.freeze(r.map(value=>Object.freeze({kind:"text",value})))}));
 return result("delimited-v1",cols,rows,{delimiter,header});
}
function records(nodes,locations,profile){
 if(nodes.length>limits.rows)fail("ROW_LIMIT");
 const names=[],seen=new Set();
 for(const n of nodes){if(n.kind!=="object")fail("OBJECT_RECORD_REQUIRED");for(const k of n.keys||Object.keys(n.value)){if(!seen.has(k)){if(names.length>=limits.columns)fail("COLUMN_LIMIT");seen.add(k);names.push(k)}}}
 const cols=columns(names);if(nodes.length*cols.length>limits.cells)fail("CELL_LIMIT");
 const rows=nodes.map((n,i)=>Object.freeze({ordinal:i+1,locator:Object.freeze({...locations[i],...(locations[i].path?{path:Object.freeze(locations[i].path.slice())}:{})}),cells:Object.freeze(names.map(k=>m.own(n.value,k)?cell(n.value[k]):missing))}));
 return result(profile,cols,rows);
}
function jsonRecords(text){
 checkText(text);const n=m.parseJSON(text);if(n.kind!=="array")fail("JSON_ARRAY_REQUIRED");
 return records(n.value,n.value.map((_,i)=>({path:[i]})),"json-records-v1");
}
function ndjson(text){
 checkText(text);const nodes=[],locations=[];let start=0,line=1,count=0;
 function visit(n){if(++count>limits.nodes)fail("JSON_COMPLEXITY_LIMIT");if(n.kind==="array")n.value.forEach(visit);else if(n.kind==="object")for(const k of n.keys||Object.keys(n.value))visit(n.value[k]);}
 function add(end){const s=text.slice(start,end);if(!s.trim())fail("EMPTY_NDJSON_RECORD");if(nodes.length>=limits.rows)fail("ROW_LIMIT");const n=m.parseJSON(s);visit(n);nodes.push(n);locations.push({lineStart:line,lineEnd:line});}
 for(let i=0;i<text.length;i++){if(text[i]==="\r"||text[i]==="\n"){add(i);if(text[i]==="\r"&&text[i+1]==="\n")i++;start=i+1;line++}}
 if(start<text.length)add(text.length);if(!nodes.length)fail("EMPTY_DATASET");
 // Total syntax complexity across records is independently bounded.
 return records(nodes,locations,"ndjson-records-v1");
}
function plain(text){
 checkText(text);const rows=[];let start=0,line=1;
 function add(end){if(rows.length>=limits.rows)fail("ROW_LIMIT");rows.push(Object.freeze({ordinal:line,locator:Object.freeze({lineStart:line,lineEnd:line}),cells:Object.freeze([Object.freeze({kind:"text",value:text.slice(start,end)})])}));line++}
 for(let i=0;i<text.length;i++){if(text[i]==="\r"||text[i]==="\n"){add(i);if(text[i]==="\r"&&text[i+1]==="\n")i++;start=i+1}}
 if(start<text.length)add(text.length);
 return result("plain-lines-v1",columns(["Line"]),rows);
}
function xmlStructure(text){
 checkText(text);const tree=xml.parseXML(text),names=new Map();let elements=0;
 function visit(e){if(e.uri==="http://www.w3.org/2001/XInclude")fail("UNSUPPORTED_XINCLUDE");elements++;const key=JSON.stringify([e.uri,e.local]);if(!names.has(key)&&names.size>=2000)fail("XML_STRUCTURE_LIMIT");names.set(key,(names.get(key)||0)+1);e.children.forEach(visit);}
 visit(tree);return {profile:"restricted-xml-structure-v1",elements,names:[...names].map(([k,count])=>({name:JSON.parse(k),count})),limitations:["Selected inert XML profile; 1 MiB input limit; no tabular flattening."]};
}
function parse(text,profile,options={}){
 if(profile==="delimited")return delimited(text,options);
 if(profile==="json")return jsonRecords(text);
 if(profile==="ndjson")return ndjson(text);
 if(profile==="plain")return plain(text);
 if(profile==="xml")return xmlStructure(text);
 fail("UNSUPPORTED_PROFILE");
}
const api=Object.freeze({decodeSource,parse,delimited,jsonRecords,ndjson,plain,xmlStructure});
if(node)module.exports=api;else root.toolboxInvestigationDataParser=api;
})(typeof self!=="undefined"?self:globalThis);
