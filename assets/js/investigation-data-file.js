"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const p=node?require("./investigation-data-parser.js"):root.toolboxInvestigationDataParser;
const {fail,limits:L}=m;
function check(b){if(!(b instanceof Uint8Array)||b.length>L.binaryBytes)fail("BINARY_LIMIT");return b}
function signature(b,extension=""){check(b);m.scalarText(extension,16);const starts=a=>a.every((v,i)=>b[i]===v);
 const sigs=[["PNG","png",[137,80,78,71,13,10,26,10]],["JPEG","jpg",[255,216,255]],["PDF","pdf",[37,80,68,70,45]],["ZIP family","zip",[80,75,3,4]],["ZIP family","zip",[80,75,5,6]],["GZIP","gz",[31,139]],["GIF87a","gif",[71,73,70,56,55,97]],["GIF89a","gif",[71,73,70,56,57,97]],["OLE compound file","ole",[208,207,17,224,161,177,26,225]],["SQLite","sqlite",[83,81,76,105,116,101,32,102,111,114,109,97,116,32,51,0]]];
 const hits=sigs.filter(x=>starts(x[2]));const ext=extension.toLowerCase().replace(/^\./,"");const possible=hits.flatMap(x=>x[1]==="zip"?["zip","xlsx","ods","docx","pptx"]:x[1]==="jpg"?["jpg","jpeg"]:x[1]==="ole"?["ole","xls","doc","ppt"]:x[1]==="sqlite"?["sqlite","sqlite3","db"]:[x[1]]);
 return {byteLength:b.length,observations:hits.map(x=>x[0]),extension:ext,status:!hits.length?"unknown":!ext?"not-supplied":possible.includes(ext)?"consistent-prefix":"possible-mismatch",limitations:["Byte-prefix observations only, not definitive format identification or malware scanning."]};
}
function hex(b,offset=0,count=4096){check(b);if(!Number.isSafeInteger(offset)||offset<0||offset>b.length||!Number.isInteger(count)||count<1||count>4096)fail("INVALID_BYTE_PAGE");const end=Math.min(b.length,offset+count,offset+3200),rows=[];for(let i=offset;i<end;i+=16){const x=b.subarray(i,Math.min(i+16,end));rows.push({offset:i,hex:[...x].map(v=>v.toString(16).padStart(2,"0")).join(" "),ascii:[...x].map(v=>v>=32&&v<=126?String.fromCharCode(v):".").join("")})}return {length:b.length,offset,shown:end-offset,next:end<b.length?end:null,rows}}
async function digest(b){check(b);const cryptoApi=root.crypto||(node?require("node:crypto").webcrypto:null);if(!cryptoApi?.subtle)return null;return [...new Uint8Array(await cryptoApi.subtle.digest("SHA-256",b))].map(v=>v.toString(16).padStart(2,"0")).join("")}
async function compare(a,b){check(a);check(b);if(a.length+b.length>L.totalBytes)fail("TOTAL_LIMIT");let differences=0;const offsets=[];for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i]){differences++;if(offsets.length<2000)offsets.push(i)}return {leftBytes:a.length,rightBytes:b.length,leftSHA256:await digest(a),rightSHA256:await digest(b),equal:differences===0,differences,firstDifference:offsets[0]??null,offsets,detailTruncated:differences>offsets.length}}
function encoding(b,selected="utf-8"){check(b);if(b.length>L.sourceBytes)fail("TEXT_SOURCE_LIMIT");const bom=b[0]===239&&b[1]===187&&b[2]===191?"utf-8":b[0]===255&&b[1]===254?"utf-16le":b[0]===254&&b[1]===255?"utf-16be":null;
 let utf8=false;try{new TextDecoder("utf-8",{fatal:true}).decode(b);utf8=true}catch{}
 let status,units=null;try{const x=p.decodeSource(b,selected);status="decoded";units=x.text.length}catch(e){status=e.code||"INVALID_ENCODING"}
 return {bom,strictUtf8Valid:utf8,selected,status,decodedUnits:units,limitations:["BOM and decoding validity are indicators, not general encoding detection."]}}
function lines(text){m.bytes(text,L.sourceBytes);let physicalLine=1;const counts={CRLF:0,LF:0,CR:0},details=[];for(let i=0;i<text.length;i++){let kind=null,at=i;if(text[i]==="\r"){if(text[i+1]==="\n"){kind="CRLF";i++}else kind="CR"}else if(text[i]==="\n")kind="LF";if(kind){counts[kind]++;if(details.length<2000)details.push({physicalLine,utf16Offset:at,kind});physicalLine++}}const total=Object.values(counts).reduce((a,b)=>a+b,0);return {counts,mixed:Object.values(counts).filter(n=>n>0).length>1,details,detailTruncated:total>details.length,physicalLines:text.length?total+(!/[\r\n]$/.test(text)?1:0):0,limitations:["Physical line endings include line breaks inside quoted records."]}}
const api=Object.freeze({signature,hex,digest,compare,encoding,lines});
if(node)module.exports=api;else root.toolboxInvestigationDataFile=api;
})(typeof self!=="undefined"?self:globalThis);
