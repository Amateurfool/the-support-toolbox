"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const p=require("../assets/js/investigation-data-parser.js"),m=require("../assets/js/investigation-data-model.js"),w=require("../assets/js/investigation-data-worker.js");
const c1="\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178";
const alphabet=Array.from({length:256},(_,b)=>b>=128&&b<=159?c1[b-128]:String.fromCharCode(b)).join("");
test("OT38 Windows-1252 exact byte mapping and bounded reusable chunks",()=>{
 for(let b=0;b<256;b++)assert.deepEqual(p.decodeSource(Uint8Array.of(b),"windows-1252"),{text:alphabet[b],encoding:"windows-1252",bom:null,byteLength:1});
 for(const n of [0,1,255,256,8191,8192,8193,16383,16384,16385,m.limits.sourceBytes-1,m.limits.sourceBytes]){
  const input=Uint8Array.from({length:n},(_,i)=>i%256),expected=alphabet.repeat(Math.ceil(n/256)).slice(0,n);
  assert.deepEqual(p.decodeSource(input,"windows-1252"),{text:expected,encoding:"windows-1252",bom:null,byteLength:n});
  assert.ok(input.every((b,i)=>b===i%256));
 }
});
test("OT38 Windows-1252 view boundaries and fail-closed validation",()=>{
 const input=Uint8Array.of(255,254,65,128,157,66,254,255);assert.equal(p.decodeSource(input.subarray(2,6),"windows-1252").text,"A\u20ac\u009dB");assert.deepEqual([...input],[255,254,65,128,157,66,254,255]);
 for(const [a,e,code] of [[new Uint8Array(m.limits.sourceBytes+1),"windows-1252","SOURCE_LIMIT"],[new Uint16Array(1),"windows-1252","SOURCE_LIMIT"],[Uint8Array.of(65),"latin1","UNSUPPORTED_ENCODING"],[Uint8Array.of(239,187,191),"windows-1252","BOM_ENCODING_MISMATCH"],[Uint8Array.of(255,254),"windows-1252","BOM_ENCODING_MISMATCH"],[Uint8Array.of(254,255),"windows-1252","BOM_ENCODING_MISMATCH"],[Uint8Array.of(195,40),"utf-8","INVALID_ENCODING"],[Uint8Array.of(97),"utf-16le","INVALID_ENCODING"],[Uint8Array.of(216,0),"utf-16be","INVALID_ENCODING"]])assert.throws(()=>p.decodeSource(a,e),{code});
});
test("OT38 Windows-1252 worker Blob import, page, invalid import and reset",async()=>{
 const worker=w.makeWorker();let requestId=0,revision=0;async function call(op,args){const r=await worker.dispatch({v:1,generation:1,requestId:++requestId,expectedRevision:revision,op,args});revision=r.revision;return r;}
 assert.equal((await call("init",{})).type,"result");
 const imported=await call("import",{blob:new Blob([Uint8Array.of(105,100,44,110,111,116,101,10,49,44,128,145,157)]),profile:"delimited",encoding:"windows-1252",origin:"imported"});assert.equal(imported.type,"result");const id=imported.payload.sources[0].id;assert.equal(imported.payload.sources[0].recordCount,1);
 const page=await call("page",{id,options:{pageSize:10}});assert.equal(page.type,"result");assert.equal(page.payload.rows[0].cells[1].value,"\u20ac\u2018\u009d");
 const rejected=await call("import",{blob:new Blob([Uint8Array.of(239,187,191)]),profile:"plain",encoding:"windows-1252",origin:"imported"});assert.equal(rejected.type,"error");assert.equal(rejected.payload.code,"BOM_ENCODING_MISMATCH");assert.equal(rejected.revision,1);
 assert.equal((await call("status",{})).payload.sources.length,1);assert.equal((await call("reset",{})).payload.sources.length,0);
});
