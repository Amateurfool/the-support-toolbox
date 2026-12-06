"use strict";
// OT12a diagnostic harness only. No production modifications or real user data.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),crypto=require("node:crypto"),os=require("node:os");
const roots={old:process.env.AF048_BASELINE,new:process.env.AF048_CANDIDATE};
const v={old:"1.8.0-rc.1",new:"1.8.1-rc.1"};
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp"};
const rules=fs.readFileSync(path.join(roots.new,"_headers"),"utf8").trim().split(/\n(?=\/)/).map(x=>x.trim().split("\n"));
let mode="old",requests=[],staleServed=false;
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,"http://localhost").pathname,sub=p.startsWith("/the-support-toolbox/"),route=sub?p.slice("/the-support-toolbox".length):p;
 if(!sub&&route.endsWith("/index.html")){res.writeHead(302,{Location:p.slice(0,-10)}).end();return}
 const file=route.endsWith("/")?route+"index.html":route;
 let release=mode==="old"?"old":"new";
 if(mode==="stale-worker"&&file==="/sw.js")release="old";
 if(mode==="stale-legal"&&file==="/legal/index.html")release="old";
 const root=roots[release],f=path.resolve(root,"."+file);
 if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 const bytes=fs.readFileSync(f),etag='"'+hash(bytes)+'"';
 const h={"Content-Type":mime[path.extname(f)],"Cache-Control":"public, max-age=0, must-revalidate","ETag":etag};
 if(!sub)for(const [rule,...lines] of rules)if(rule==="/*"||rule===file)for(const line of lines){const i=line.indexOf(":"),k=line.slice(0,i).trim(),value=line.slice(i+1).trim();h[k]=h[k]?h[k]+", "+value:value}
 const status=req.headers["if-none-match"]===etag?304:200;
 requests.push({file,release,status,mode,conditional:!!req.headers["if-none-match"],worker:req.headers["service-worker"]||null,cache:req.headers["cache-control"]||null});
 if(mode==="stale-legal"&&file==="/legal/index.html")staleServed=true;
 const send=()=>{res.writeHead(status,h);res.end(status===304?undefined:bytes)};
 // Deliberate latency, accelerated model of 113 sequential asset downloads.
 if(mode==="slow"&&file!=="/sw.js")setTimeout(send,100);else send();
});
const pass="fictional diagnostic case passphrase",delay=ms=>new Promise(r=>setTimeout(r,ms));
async function snapshot(p){return p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();const worker=w=>w?{state:w.state,scriptURL:w.scriptURL}:null;return {online:navigator.onLine,controller:worker(navigator.serviceWorker.controller),active:worker(r?.active),waiting:worker(r?.waiting),installing:worker(r?.installing),via:r?.updateViaCache,caches:Object.fromEntries(await Promise.all((await caches.keys()).map(async k=>[k,(await(await caches.open(k)).keys()).length]))),indicator:document.querySelector("#offline-indicator")?.textContent,detail:document.querySelector("#offline-status")?.textContent,consent:localStorage.getItem("support-toolbox-offline-enabled"),failures:window.__diagFailures||[]}})}
async function watch(p){await p.evaluate(()=>{window.__diagFailures=[];navigator.serviceWorker.addEventListener("message",e=>{if(e.data?.type==="TOOLBOX_INSTALL_FAILURE")window.__diagFailures.push({version:e.data.version,code:e.data.code,asset:e.data.asset})})})}
const complete=(s,x)=>Object.entries(s.caches).some(([k,n])=>k.endsWith(v[x])&&n===113);
const waiting=s=>s.waiting?.state==="installed"&&!s.installing&&complete(s,"old")&&complete(s,"new")&&Object.keys(s.caches).length===2;
async function until(p,fn,ms,label){let s,start=Date.now();while(Date.now()-start<ms){s=await snapshot(p);if(fn(s))return{state:s,elapsed:Date.now()-start};await delay(100)}throw Error(label+" timeout "+JSON.stringify(s))}
async function update(p){return p.evaluate(async()=>{try{const r=await navigator.serviceWorker.getRegistration();await r.update();return "resolved"}catch(e){return e.name+": "+e.message}})}
async function seed(p,url){await p.goto(url);await p.locator("#settings").click();await p.locator("#offline-enable").click();await until(p,s=>complete(s,"old")&&s.active?.state==="activated",45000,"seed");await p.reload();await until(p,s=>s.indicator==="Ready for offline use",15000,"seed ready");return p.evaluate(async({scope,pass})=>{const a=toolboxCaseStorage.createAdapter({scope});await a.setup(pass,true);const c=toolboxCaseModel.create("Synthetic OT12a");await a.save(c,null);a.dispose();toolboxPreferences.toggle(toolboxRegistry[0].id);localStorage.setItem("toolbox-theme","light");return c.id},{scope:url,pass})}
async function intact(p,url,id){assert.equal(await p.evaluate(async({scope,id,pass})=>{const a=toolboxCaseStorage.createAdapter({scope});try{await a.unlock(pass);return (await a.load(id)).title==="Synthetic OT12a"&&toolboxPreferences.get().favourites.length===1&&localStorage.getItem("toolbox-theme")==="light"&&localStorage.getItem("support-toolbox-offline-enabled")==="1"}finally{a.dispose()}},{scope:url,id,pass}),true)}
async function ctx(dir){return chromium.launchPersistentContext(dir,{channel:"chrome",headless:true,viewport:{width:1280,height:800}})}
let n=0;async function check(label,fn){await fn();n++;console.log("PASS DIAG "+label)}
async function trial(origin,scope,scenario){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ot12a-")),url=origin+scope,label=scope+" "+scenario;
 let c,p,id;mode="old";requests=[];staleServed=false;
 try{
 c=await ctx(dir);p=c.pages()[0]||await c.newPage();id=await seed(p,url);await c.close();c=null;
 // Reopen same persistent profile, offline first, matching OT12 sequence.
 mode=scenario;requests=[];c=await ctx(dir);p=c.pages()[0]||await c.newPage();
 const workerEvents=[];const cdp=await c.newCDPSession(p);await cdp.send("ServiceWorker.enable");cdp.on("ServiceWorker.workerVersionUpdated",({versions})=>{for(const w of versions)workerEvents.push({status:w.status,runningStatus:w.runningStatus,scriptURL:w.scriptURL})});
 await c.setOffline(true);await p.goto(url);await watch(p);await intact(p,url,id);
 const before=await snapshot(p);assert.ok(complete(before,"old"));await c.setOffline(false);
 // Deliberately observe the unmodified prior harness action before the improved diagnostics.
 const t=Date.now(),outcome=await update(p);console.log("DIAG UPDATE "+label+" "+JSON.stringify({outcome,before,elapsed:Date.now()-t}));
 if(scenario==="stale-worker"){
  await delay(1200);
  await check(label+" stale worker produces no new waiting snapshot despite resolved update",async()=>{const s=await snapshot(p);assert.equal(outcome,"resolved");assert.ok(complete(s,"old")&&!complete(s,"new")&&!s.waiting);assert.ok(requests.some(r=>r.file==="/sw.js"&&r.release==="old"));await intact(p,url,id);console.log("DIAG STALE WORKER "+JSON.stringify(s))});
  mode="new";await update(p);
 }else if(scenario==="stale-legal"){
  await check(label+" stale legal rejection preserves old snapshot and record",async()=>{const r=await until(p,s=>staleServed&&!s.installing&&!s.waiting&&s.failures.some(f=>f.code==="VERSION_MISMATCH"&&f.asset==="legal/index.html")&&!complete(s,"new"),30000,"stale legal");assert.ok(complete(r.state,"old"));await intact(p,url,id);console.log("DIAG STALE LEGAL "+JSON.stringify(r))});
  mode="new";await update(p);
 }else if(scenario==="slow"){
  await check(label+" partial install would exceed an artificially short deadline without failing",async()=>{await delay(1500);const s=await snapshot(p);assert.ok(complete(s,"old"));assert.ok(!waiting(s));assert.ok(s.installing||Object.entries(s.caches).some(([k,n])=>k.endsWith(v.new)&&n<113));await intact(p,url,id);console.log("DIAG SLOW "+JSON.stringify(s))});
 }
 await check(label+" exact complete waiting snapshot and preserved encrypted case",async()=>{const r=await until(p,waiting,60000,"complete waiting");await delay(500);assert.ok(waiting(await snapshot(p)));await intact(p,url,id);console.log("DIAG WAITING "+JSON.stringify({elapsedSinceUpdate:Date.now()-t,state:r.state,events:workerEvents.slice(-12),workerRequests:requests.filter(r=>r.file==="/sw.js"),requestCount:requests.length}))});
 // Wait for normal activation after every controlled window closes; never force skipWaiting.
 await c.close();c=null;c=await ctx(dir);p=c.pages()[0]||await c.newPage();await p.goto(url);
 await check(label+" activation and existing case/preferences/consent preservation",async()=>{await until(p,s=>complete(s,"new")&&Object.keys(s.caches).length===1&&s.indicator==="Ready for offline use",30000,"activate");assert.match(await p.locator("footer").textContent(),/v1\.8\.1-rc\.1/);await intact(p,url,id)});
 }finally{if(c)await c.close();fs.rmSync(dir,{recursive:true,force:true})}
}
async function live(host){
 const paths=["","about/","legal/","sw.js","assets/js/offline-ui.js"];const names=["index.html","about/index.html","legal/index.html","sw.js","assets/js/offline-ui.js"];
 for(let i=0;i<paths.length;i++){
  const u=new URL(paths[i],host),r=await fetch(u,{redirect:"manual",signal:AbortSignal.timeout(15000),headers:{"Cache-Control":"no-cache"}}),body=Buffer.from(await r.arrayBuffer()),etag=r.headers.get("etag");assert.equal(r.status,200);assert.equal(hash(body),hash(fs.readFileSync(path.join(roots.old,names[i]))));let conditional=null;if(etag){const q=await fetch(u,{redirect:"manual",signal:AbortSignal.timeout(15000),headers:{"If-None-Match":etag,"Cache-Control":"no-cache"}});conditional=q.status;assert.ok([200,304].includes(q.status));if(q.status===200)assert.equal(hash(Buffer.from(await q.arrayBuffer())),hash(body))}
  console.log("LIVE HEADER DIAG "+JSON.stringify({host,path:paths[i]||"/",etag,conditional,status:r.status,cacheControl:r.headers.get("cache-control"),age:r.headers.get("age"),cfCache:r.headers.get("cf-cache-status"),lastModified:r.headers.get("last-modified"),vary:r.headers.get("vary")}));
 }
 await check(host+" five current baseline responses and conditional revalidation",async()=>{});
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ot12a-live-"));let c;
 try{c=await ctx(dir);let p=c.pages()[0]||await c.newPage();const id=await seed(p,host);await c.close();c=null;c=await ctx(dir);p=c.pages()[0]||await c.newPage();await c.setOffline(true);await p.goto(host);await watch(p);await intact(p,host,id);await c.setOffline(false);const result=await update(p);await delay(1000);const s=await snapshot(p);await check(host+" actual same-version update is a no-op and preserves consent/record",async()=>{assert.equal(result,"resolved");assert.ok(complete(s,"old")&&!s.waiting&&!s.installing&&Object.keys(s.caches).length===1);await intact(p,host,id);console.log("LIVE SAME VERSION "+JSON.stringify({host,result,state:s}))})}finally{if(c)await c.close();fs.rmSync(dir,{recursive:true,force:true})}
}
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;try{if(process.env.DIAG_SCOPE){for(const scenario of ["new","stale-worker","stale-legal","slow"])await trial(origin,process.env.DIAG_SCOPE,scenario);assert.equal(n,11)}else{await live(process.env.DIAG_HOST);assert.equal(n,2)}console.log("OT12A RESULT "+n+"/"+n)}finally{server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
