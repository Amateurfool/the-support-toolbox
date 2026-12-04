"use strict";
(function(root){
const M=typeof module!=="undefined"?require("./log-model.js"):root.toolboxLogModel;
function batch(args,check,deadline){
 return new Promise((resolve,reject)=>{
  let w,interval,timer,settled=false;const finish=(code,rows)=>{if(settled)return;settled=true;clearInterval(interval);clearTimeout(timer);try{w?.terminate()}catch{}if(code){const e=new Error(code);e.code=code;reject(e)}else resolve(rows)};
  if(check?.())return finish("CANCELLED");const left=deadline-Date.now();if(left<=0)return finish("REGEX_TOTAL_TIMEOUT");
  const message=m=>{if(!m||m.ok!==true||!Array.isArray(m.rows)||m.rows.length!==args.lines.length)return finish(m?.ok===false&&/^[A-Z_]{1,64}$/.test(m.code)?m.code:"REGEX_FAILED");finish(null,m.rows)};
  try{if(typeof module!=="undefined"){const {Worker}=require("node:worker_threads");w=new Worker(require("node:path").join(__dirname,"log-regex-worker.js"));w.on("message",message);w.on("error",()=>finish("REGEX_WORKER_FAILED"));w.on("exit",()=>finish("REGEX_WORKER_FAILED"))}else{w=new Worker("log-regex-worker.js");w.onmessage=e=>message(e.data);w.onerror=()=>finish("REGEX_WORKER_FAILED");w.onmessageerror=()=>finish("REGEX_WORKER_FAILED")}}catch{return finish("REGEX_WORKER_UNAVAILABLE")}
  timer=setTimeout(()=>finish(left<2000?"REGEX_TOTAL_TIMEOUT":"REGEX_TIMEOUT"),Math.min(left,2000));interval=setInterval(()=>{if(check?.())finish("CANCELLED")},20);
  try{w.postMessage(args)}catch{finish("REGEX_WORKER_FAILED")}
 });
}
async function matchLines(lines,config,check,progress){
 const deadline=Date.now()+10000,results=[];let part=[],units=0,batches=0,totalOutput=0;
 async function flush(){if(!part.length)return;if(++batches>20)M.fail("REGEX_TOTAL_LIMIT");const rows=await batch({pattern:config.pattern,flags:config.flags,lines:part},check,deadline);for(const row of rows){if(row!==null){for(const v of row)if(v!==null&&(totalOutput+=v.length)>1000000)M.fail("REGEX_OUTPUT_LIMIT")}results.push(row)}part=[];units=0;progress?.(results.length,lines.length)}
 for(const s of lines){if(check?.())M.fail("CANCELLED");if(s.length+1>50000)M.fail("REGEX_SUBJECT_LIMIT");if(part.length>=2000||units+s.length+1>50000)await flush();part.push(s);units+=s.length+1}
 await flush();if(check?.())M.fail("CANCELLED");return results;
}
const api=Object.freeze({matchLines,batch});
if(typeof module!=="undefined")module.exports=api;else root.toolboxLogRegexRunner=api;
})(globalThis);
