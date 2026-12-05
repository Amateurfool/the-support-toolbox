"use strict";
(function(root){
const node=typeof module!=="undefined"&&module.exports;
const m=node?require("./investigation-data-model.js"):root.toolboxInvestigationDataModel;
const {fail}=m;
const caps=Object.freeze({compressed:5*1048576,expanded:16*1048576,entry:4*1048576,entries:256,ratio:100});
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i&1)?(i>>>1)^0xedb88320:i>>>1;return i>>>0});
function crc32(b){let x=0xffffffff;for(const c of b)x=(x>>>8)^crcTable[(x^c)&255];return (x^0xffffffff)>>>0}
function inventory(b){
 if(!(b instanceof Uint8Array)||b.length<22||b.length>caps.compressed)fail("ZIP_SIZE_LIMIT");
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength),u16=i=>{if(i<0||i+2>b.length)fail("ZIP_TRUNCATED");return d.getUint16(i,true)},u32=i=>{if(i<0||i+4>b.length)fail("ZIP_TRUNCATED");return d.getUint32(i,true)};
 let end=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===b.length){end=i;break}
 if(end<0)fail("ZIP_END_NOT_FOUND");if(u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))fail("ZIP_MULTIPART_UNSUPPORTED");
 const n=u16(end+10),length=u32(end+12),start=u32(end+16);
 if(!n||n>caps.entries||start+length!==end)fail("ZIP_DIRECTORY_LIMIT_OR_LAYOUT");
 let pos=start,total=0;const files=[],seen=new Set(),intervals=[];
 function filename(offset,len,flags){if(!len||len>512||offset+len>b.length)fail("ZIP_NAME_LIMIT");const a=b.subarray(offset,offset+len);if(!(flags&2048)&&a.some(x=>x>127))fail("ZIP_LEGACY_NAME_UNSUPPORTED");let s;try{s=new TextDecoder("utf-8",{fatal:true}).decode(a)}catch{fail("ZIP_INVALID_NAME")}
 if(!/^[A-Za-z0-9_.+\-\/\[\] ]+$/.test(s)||s.startsWith("/")||s.split("/").some((x,i,arr)=>x===".."||x==="."||!x&&i!==arr.length-1))fail("ZIP_UNSAFE_NAME");return s}
 function extras(off,len){if(off+len>b.length)fail("ZIP_TRUNCATED");for(let i=off;i<off+len;){if(i+4>off+len)fail("ZIP_EXTRA_LAYOUT");const id=u16(i),size=u16(i+2);if(id===1||id===0x9901||id===0x7075)fail("ZIP_UNSUPPORTED_EXTRA");i+=4+size;if(i>off+len)fail("ZIP_EXTRA_LAYOUT")}}
 for(let k=0;k<n;k++){
  if(pos+46>end||u32(pos)!==0x02014b50)fail("ZIP_DIRECTORY_LAYOUT");
  const flags=u16(pos+8),method=u16(pos+10),crc=u32(pos+16),compressed=u32(pos+20),size=u32(pos+24),nl=u16(pos+28),el=u16(pos+30),cl=u16(pos+32),disk=u16(pos+34),attrs=u32(pos+38),local=u32(pos+42);
  if(flags&~(2048|8|6)||![0,8].includes(method)||disk||((attrs>>>16)&0xf000)===0xa000)fail("ZIP_UNSUPPORTED_ENTRY");
  if(pos+46+nl+el+cl>end)fail("ZIP_DIRECTORY_LAYOUT");const name=filename(pos+46,nl,flags);extras(pos+46+nl,el);
  if(seen.has(name.toLowerCase()))fail("ZIP_DUPLICATE_NAME");seen.add(name.toLowerCase());
  if(size>caps.entry||size>Math.max(1,compressed)*caps.ratio||(method===0&&size!==compressed)||total+size>caps.expanded)fail("ZIP_EXPANSION_LIMIT");total+=size;
  if(local+30>start||u32(local)!==0x04034b50||u16(local+6)!==flags||u16(local+8)!==method)fail("ZIP_LOCAL_MISMATCH");
  const lnl=u16(local+26),lel=u16(local+28),data=local+30+lnl+lel;
  if(data+compressed>start||filename(local+30,lnl,flags)!==name)fail("ZIP_LOCAL_MISMATCH");extras(local+30+lnl,lel);
  let finish=data+compressed;
  if(flags&8){if(u32(local+14)!==0&&u32(local+14)!==crc||u32(local+18)!==0&&u32(local+18)!==compressed||u32(local+22)!==0&&u32(local+22)!==size)fail("ZIP_LOCAL_MISMATCH");if(u32(finish)===0x08074b50)finish+=4;if(finish+12>start||u32(finish)!==crc||u32(finish+4)!==compressed||u32(finish+8)!==size)fail("ZIP_DESCRIPTOR_MISMATCH");finish+=12}
  else if(u32(local+14)!==crc||u32(local+18)!==compressed||u32(local+22)!==size)fail("ZIP_LOCAL_MISMATCH");
  intervals.push([local,finish]);files.push(Object.freeze({name,method,crc,compressed,size,data}));pos+=46+nl+el+cl;
 }
 if(pos!==end)fail("ZIP_DIRECTORY_LAYOUT");intervals.sort((a,b)=>a[0]-b[0]);let expected=0;for(const [a,z] of intervals){if(a!==expected)fail("ZIP_OVERLAP_OR_GAP");expected=z}if(expected!==start)fail("ZIP_OVERLAP_OR_GAP");
 return Object.freeze(files);
}
async function open(b){
 const entries=inventory(b),files=new Map();let total=0;
 for(const x of entries){
  const input=b.subarray(x.data,x.data+x.compressed);let out;
  if(x.method===0)out=input.slice();
  else{
   if(typeof DecompressionStream!=="function")fail("NATIVE_DEFLATE_UNAVAILABLE");let reader;
   try{reader=new Blob([input]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader()}catch{fail("NATIVE_DEFLATE_UNAVAILABLE")}
   const chunks=[];let length=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>x.size||length>caps.entry||total+length>caps.expanded||length>Math.max(1,x.compressed)*caps.ratio){await reader.cancel();fail("ZIP_ACTUAL_EXPANSION_LIMIT")}chunks.push(value)}}
   catch(e){try{await reader.cancel()}catch{}if(e.code)throw e;fail("ZIP_DEFLATE_ERROR")}
   out=new Uint8Array(length);let i=0;for(const chunk of chunks){out.set(chunk,i);i+=chunk.byteLength}
  }
  if(out.length!==x.size||crc32(out)!==x.crc)fail("ZIP_CRC_OR_SIZE_MISMATCH");total+=out.length;if(total>caps.expanded)fail("ZIP_EXPANSION_LIMIT");files.set(x.name,out);
 }
 return files;
}
const api=Object.freeze({caps,crc32,inventory,open});
if(node)module.exports=api;else root.toolboxInvestigationDataZip=api;
})(typeof self!=="undefined"?self:globalThis);
