"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),allow=new Set(["/assets/js/log-model.js","/assets/js/log-parser.js","/assets/js/log-worker.js","/assets/js/log-analysis.js","/assets/js/log-regex-runner.js","/assets/js/log-regex-worker.js"]),requests=[],external=[],errors=[];
const server=http.createServer((req,res)=>{
 requests.push({method:req.method,url:req.url});
 if(req.method!=="GET"){res.writeHead(405).end();return}
 if(req.url==="/"){res.writeHead(200,{"Content-Type":"text/html","Cache-Control":"no-store"}).end("<!doctype html><html lang=en><meta charset=utf-8><title>Isolated log worker checks</title><body><h1>Isolated test</h1></body></html>");return}
 if(!allow.has(req.url)){res.writeHead(404).end();return}
 res.writeHead(200,{"Content-Type":"text/javascript","Cache-Control":"no-store"});fs.createReadStream(path.join(root,req.url)).pipe(res);
});
let count=0;
async function main(){
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const context=await browser.newContext({serviceWorkers:"block"}),page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));context.on("request",r=>{if(!r.url().startsWith(origin+"/"))external.push(r.url())});
 await page.goto(origin+"/");
 await page.evaluate(()=>{
  window.w=new Worker("/assets/js/log-worker.js");window.seq=0;window.rev=0;window.pending=new Map();window.progress=0;
  w.onmessage=e=>{const m=e.data;if(m.type==="progress"){window.progress++;return}const p=pending.get(m.requestId);if(p){pending.delete(m.requestId);clearTimeout(p.timer);if(m.type==="result")window.rev=Math.max(window.rev,m.revision);p.resolve(m)}};
  window.call=(op,args={},revision=window.rev,id="r"+(++window.seq),generation="g1")=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error("Worker reply deadline: "+op))},60000);pending.set(id,{resolve,timer});w.postMessage({v:1,generation,requestId:id,expectedRevision:revision,op,args})});
 });
 const check=async(name,fn)=>{await fn();count++;console.log("PASS "+name)};
 await check("actual dedicated worker handshake",async()=>{const r=await page.evaluate(()=>call("init"));assert.equal(r.type,"result");assert.equal(r.payload.events,0)});
 await check("Blob import, multiline, raw offsets, controlled invalid encoding",async()=>{
  const result=await page.evaluate(async()=>{const i=await call("import",{blob:new Blob(["2026-12-04T10:00:00Z ERROR failed\n  stack\nunknown"]),options:{profile:"application-text",multiline:"indent"}});const p=await call("page",{severity:"ERROR"});const d=await call("detail",{eventId:p.payload.rows[0].id});const b=await call("import",{blob:new Blob([new Uint8Array([255])]),options:{profile:"plain"}});return {i,p,d,b}});
  assert.equal(result.i.payload.events,2);assert.equal(result.p.payload.count,1);assert.equal(result.d.payload.raw,"2026-12-04T10:00:00Z ERROR failed\n  stack\n");assert.equal(result.b.payload.code,"INVALID_ENCODING");
 });
 await check("inspection, revision and clock correction",async()=>{const r=await page.evaluate(async()=>{const inspect=await call("inspect",{text:'{"id":"001"}\n{"id":"002"}'});const stale=await call("status",{},0);const clock=await call("setClock",{sourceId:"S1",clockMs:1000});const p=await call("page",{timeMode:"known"});return {inspect,stale,clock,p}});assert.equal(r.inspect.payload.candidates.find(x=>x.profile==="jsonl").matched,2);assert.equal(r.stale.payload.code,"STALE_REVISION");assert.equal(r.clock.type,"result");assert.equal(r.p.payload.rows[0].correctedEpochMs,r.p.payload.rows[0].time.epochMs+1000)});
 await check("cancel staged import without damaging accepted source",async()=>{const r=await page.evaluate(async()=>{const run=call("import",{text:"x\n".repeat(25000),options:{profile:"plain"}},rev,"long");const c=await call("cancel",{requestId:"long"});const result=await run;return {c,result,status:await call("status")}});assert.equal(r.c.payload.cancelRequested,true);assert.equal(r.result.payload.code,"CANCELLED");assert.equal(r.status.payload.events,2)});
 await check("structured mapping preserves identifiers and malformed count",async()=>{const r=await page.evaluate(async()=>{const i=await call("import",{text:'{"id":9007199254740993,"m":"test"}\n{"id":1,"id":2}',options:{profile:"jsonl",mapping:{request:"id",message:"m"}}});const p=await call("page",{sourceId:i.payload.sources[1].id});const d=await call("detail",{eventId:p.payload.rows[0].id});return {i,p,d}});assert.equal(r.d.payload.event.ids.request,"9007199254740993");assert.equal(r.p.payload.rows[1].parseStatus,"malformed")});
 await check("core analysis counts and duration statistics",async()=>{const r=await page.evaluate(async()=>{const i=await call("import",{text:'{"level":"ERROR","m":"Failed 1","d":10}\n{"level":"ERROR","m":"Failed 2","d":30}\n{"level":"INFO","m":"timeout mentioned"}',options:{profile:"jsonl",mapping:{severity:"level",message:"m",duration:"d"},durationUnit:"ms"}});const ids=[i.payload.sources.at(-1).id];return {patterns:await call("analyse",{mode:"patterns",options:{sourceIds:ids,normalise:["number"]}}),perf:await call("analyse",{mode:"performance",options:{sourceIds:ids}}),errors:await call("analyse",{mode:"errors",options:{sourceIds:ids}})}});assert.equal(r.patterns.payload.rows[0].count,2);assert.equal(r.perf.payload.statistics.median,20);assert.equal(r.perf.payload.timeoutMentions,1);assert.equal(r.errors.payload.faultCount,2)});
 await check("isolated regex preview and confirmed import",async()=>{const r=await page.evaluate(async()=>{const options={profile:"regex",regex:{pattern:"(INFO|ERROR) (.+)",captures:{severity:1,message:2}}};const p=await call("regexPreview",{text:"ERROR example\nunknown",options});const refused=await call("import",{text:"INFO ok",options});const i=await call("import",{text:"INFO ok",options,confirmed:true});return {p,refused,i}});assert.equal(r.p.payload.counts.recognised,1);assert.equal(r.p.payload.counts.unparsed,1);assert.equal(r.refused.payload.code,"REGEX_CONFIRMATION_REQUIRED");assert.equal(r.i.type,"result")});
 await check("catastrophic regex timeout leaves main session intact",async()=>{const r=await page.evaluate(async()=>{const before=await call("status");const bad=await call("regexPreview",{text:"a".repeat(32)+"!",options:{regex:{pattern:"(a+)+",captures:{message:1}}}});return {before,bad,after:await call("status")}});assert.equal(r.bad.payload.code,"REGEX_TIMEOUT");assert.equal(r.before.payload.events,r.after.payload.events);assert.equal(r.before.revision,r.after.revision)});
 await check("initial full byte/source/event envelope",async()=>{
  const r=await page.evaluate(async()=>{await call("reset");const start=performance.now();let last=null;let beats=0;const interval=setInterval(()=>beats++,20);
  try{for(let i=0;i<5;i++){const bytes=i===0?5*1048576:2621440,base=Math.floor(bytes/6000),extra=bytes-base*6000,parts=[];for(let j=0;j<6000;j++){const len=base+(j<extra?1:0),prefix=j%10===0?"ERROR ":"INFO ";parts.push(prefix+"x".repeat(len-prefix.length-1)+"\n")}const blob=new Blob(parts);last=await call("import",{blob,kind:"synthetic",options:{profile:"plain"}});if(last.type!=="result")throw Error(last.payload.code)}
  const p=await call("page",{query:"ERROR",size:200});const more=await call("import",{text:"extra",options:{profile:"plain"}});return {summary:last.payload,page:{count:p.payload.count,rows:p.payload.rows.length,next:p.payload.next},more:more.payload.code,elapsed:Math.round(performance.now()-start),beats,progress}}finally{clearInterval(interval)}});
  assert.equal(r.summary.bytes,15*1048576);assert.equal(r.summary.sources.length,5);assert.equal(r.summary.events,30000);assert.equal(r.page.count,3000);assert.ok(r.page.rows>0&&r.page.rows<=200);assert.equal(r.more,"SOURCE_LIMIT");assert.ok(r.beats>0);assert.ok(r.progress>0);console.log("CAPACITY "+JSON.stringify({bytes:r.summary.bytes,events:r.summary.events,sources:r.summary.sources.length,elapsedMs:r.elapsed,uiTimerTicks:r.beats,progressMessages:r.progress}));
 });
 await check("termination and fresh worker empty session",async()=>{const r=await page.evaluate(async()=>{w.terminate();w=new Worker("/assets/js/log-worker.js");rev=0;w.onmessage=e=>{const m=e.data,p=pending.get(m.requestId);if(p&&m.type!=="progress"){pending.delete(m.requestId);clearTimeout(p.timer);p.resolve(m)}};return call("init",{},0,"new","g2")});assert.equal(r.payload.events,0)});
 await check("no payload network requests or web storage",async()=>{assert.deepEqual(external,[]);assert.deepEqual(errors,[]);assert.ok(requests.every(r=>r.method==="GET"&&(r.url==="/"||allow.has(r.url)||r.url==="/favicon.ico")));const state=await page.evaluate(async()=>({local:localStorage.length,session:sessionStorage.length,dbs:typeof indexedDB.databases==="function"?(await indexedDB.databases()).length:null,caches:(await caches.keys()).length}));assert.deepEqual(state,{local:0,session:0,dbs:0,caches:0});});
 await context.close();console.log("LOG WORKER BROWSER "+count+"/"+count+" passed");
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
