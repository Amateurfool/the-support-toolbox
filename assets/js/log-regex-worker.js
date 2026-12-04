"use strict";
(function(root){
function fail(code){const e=new Error(code);e.code=code;throw e}
function run(a){
 if(!a||typeof a.pattern!=="string"||a.pattern.length<1||a.pattern.length>512||typeof a.flags!=="string"||!/^(?:i?u?|u?i?)$/.test(a.flags)||!Array.isArray(a.lines)||a.lines.length>2000)fail("INVALID_REGEX_CONFIG");
 let units=0;for(const s of a.lines)if(typeof s!=="string"||(units+=s.length+1)>50000)fail("REGEX_BATCH_LIMIT");
 let re;try{re=new RegExp("^(?:"+a.pattern+")$",a.flags)}catch{fail("INVALID_REGEX")}
 const rows=[];let output=0;for(const s of a.lines){const m=re.exec(s);if(!m||m[0]!==s){rows.push(null);continue}if(m[0].length===0)fail("ZERO_WIDTH_REGEX");if(m.length-1>32)fail("REGEX_CAPTURE_LIMIT");const captures=m.slice(1).map(x=>x??null);for(const v of captures)if(v!==null&&(output+=v.length)>200000)fail("REGEX_OUTPUT_LIMIT");rows.push(captures)}
 return rows;
}
function respond(a){try{return {ok:true,rows:run(a)}}catch(e){return {ok:false,code:e.message===e.code?e.code:"REGEX_FAILED"}}}
if(typeof module!=="undefined"){module.exports={run};const {parentPort}=require("node:worker_threads");if(parentPort)parentPort.on("message",a=>parentPort.postMessage(respond(a)))}else root.onmessage=e=>root.postMessage(respond(e.data));
})(globalThis);
