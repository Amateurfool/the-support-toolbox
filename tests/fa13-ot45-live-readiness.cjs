"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
let host=process.env.BASE_URL; const rehearsal=process.argv[2]==="rehearse"; const baseline=process.env.FA13_BASELINE,candidate=process.env.FA13_CANDIDATE,profile=process.env.FA13_PROFILE;
const LIVE_ENABLED=false; // Immutable OT45 safety interlock. Later activation requires explicit owner approval.
const liveMode=["live-seed","live-observe"].includes(process.argv[2]);
assert.ok(rehearsal||(LIVE_ENABLED&&liveMode),"OT45 executable restricted to isolated rehearsal; live mode requires later reviewed activation");
if(!rehearsal){assert.ok(["https://amateurfool.github.io/the-support-toolbox/","https://the-support-toolbox.pages.dev/"].includes(host));assert.ok(process.env.GITHUB_ACTIONS==="true");assert.ok(process.env.GITHUB_REF==="refs/heads/operations/v1.9.9-publication-verification");assert.ok(process.env.GITHUB_REPOSITORY==="Amateurfool/the-support-toolbox")}
const version="1.9.9-rc.1",prev="1.8.1-rc.1",cloud=rehearsal?process.env.DIAG_SCOPE==="/":host.includes("pages.dev"),sha=b=>crypto.createHash("sha256").update(b).digest("hex"),read=(root,p)=>fs.readFileSync(path.join(root,p));
const assetList=root=>JSON.parse("["+read(root,"sw.js").toString().match(/const ASSETS=Object.freeze\(\[([\s\S]*?)\]\);/)[1]+"]");
async function get(url){return fetch(url,{redirect:"manual",signal:AbortSignal.timeout(20000),headers:{"Cache-Control":"no-cache","User-Agent":"SupportToolbox-ReleaseVerification/1.9.9"}})}
class PropagationPending extends Error {}
function requireRepresentation(root,p,status,digest){
 if(root===candidate&&[502,503,504].includes(status))throw new PropagationPending(p+" temporary upstream status "+status);
 assert.equal(status,200,p);
 const expected=sha(read(root,p));
 if(root===candidate&&digest!==expected&&digest===sha(read(baseline,p)))throw new PropagationPending(p+" exact predecessor representation");
 assert.equal(digest,expected,p+" byte mismatch");
}
async function asset(root,p){const u=new URL(p.endsWith("index.html")?p.slice(0,-10):p,host),r=await get(u);const digest=sha(Buffer.from(await r.arrayBuffer()));const mime={".html":"text/html",".js":"javascript",".css":"text/css",".json":"json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/"};if(r.status===200)assert.ok(r.headers.get("content-type")?.includes(mime[path.extname(p)]),p+" MIME");requireRepresentation(root,p,r.status,digest);}
async function allAssets(root){const paths=assetList(root);assert.equal(paths.length,113);assert.equal(new Set(paths).size,113);paths.push("sw.js");let n=0;for(let i=0;i<paths.length;i+=6){const settled=await Promise.allSettled(paths.slice(i,i+6).map(async p=>{await asset(root,p);n++}));const failures=settled.filter(x=>x.status==="rejected").map(x=>x.reason);if(failures.length)throw failures.find(e=>!(e instanceof PropagationPending))||failures[0];}console.log("LIVE ASSETS "+host+" "+n+"/"+paths.length)}
async function headers(root){const rules=read(root,"_headers").toString().trim().split(/\n(?=\/)/).map(b=>b.trim().split("\n")),norm=s=>s.split(";").map(v=>v.trim().replace(/\s+/g," ")).filter(Boolean).sort().join(";");for(const p of ["index.html","about/index.html","legal/index.html","sw.js","assets/js/regex-worker.js","assets/js/log-worker.js","assets/js/log-regex-worker.js","assets/js/windows-worker.js","assets/js/api-worker.js","assets/js/investigation-data-worker.js"]){const r=await get(new URL(p.endsWith("index.html")?p.slice(0,-10):p,host));assert.equal(r.status,200);if(cloud){for(const [rule,...lines] of rules){if(rule!=="/*"&&rule!=="/"+p)continue;for(const l of lines){const i=l.indexOf(":"),k=l.slice(0,i).trim(),v=l.slice(i+1).trim(),actual=r.headers.get(k);assert.ok(actual,k+" absent "+p);if(k==="Content-Security-Policy")assert.ok(actual.split(",").map(norm).includes(norm(v)),p+" CSP");else assert.equal(actual,v,p+" "+k)}}}else if(p.endsWith(".html")){const s=await r.text();assert.match(s,/http-equiv="Content-Security-Policy"/i);assert.match(s,/connect-src 'none'/i)} }console.log("LIVE HEADER SAMPLE 10/10 "+host)}
const pass="Fictional FA13 release test only";const {chromium}=require("playwright");
const cache=p=>p.evaluate(async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async n=>[n,(await(await caches.open(n)).keys()).length]))));
const setup=async()=>chromium.launchPersistentContext(profile,{channel:"chrome",headless:true,viewport:{width:1280,height:800}});
const dialogs=p=>{p.on("dialog",d=>d.accept());return p};
const wait=async(fn,ms=30000)=>{const end=Date.now()+ms;let x;while(Date.now()<end){x=await fn();if(x)return x;await new Promise(r=>setTimeout(r,250))}throw Error("condition not met")};
async function settings(p){if(!await p.locator("#settings-dialog").evaluate(e=>e.open))await p.locator("#settings").click()}
async function ready(p,v){await p.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:60000});assert.match(await p.locator("#offline-status").textContent(),/113\/113/);assert.ok((await p.locator("#offline-status").textContent()).includes(v))}
async function save(p){const record=await p.evaluate(async({scope,pass})=>{const a=toolboxCaseStorage.createAdapter({scope});await a.setup(pass,true);const initial=toolboxCaseModel.create("Synthetic FA13 release case");await a.save(initial,null);const c=toolboxCaseModel.patch(initial,{symptoms:"OT45 fictional revised symptoms",environment:"OT45 fictional environment",reference:"OT45-SYNTHETIC",objective:"OT45 fictional objective"});await a.save(c,initial.revision);a.dispose();return c},{scope:host,pass});fs.writeFileSync(profile+"-record.json",JSON.stringify(record),{mode:0o600});return record.id}
async function intact(p,id){
 const expected=JSON.parse(fs.readFileSync(profile+"-record.json","utf8"));assert.equal(id,expected.id);assert.equal(expected.revision,2);
 const state=await p.evaluate(async({scope,id,pass})=>{
  const a=toolboxCaseStorage.createAdapter({scope});try{if(a.choice()!=="locked"||a.isUnlocked())throw Error("Workspace not locked at adapter creation");await a.unlock(pass);const list=await a.list();if(list.count!==1)throw Error("Unexpected saved count");return await a.load(id)}finally{a.dispose()}
 },{scope:host,id,pass});assert.deepEqual(state,expected);assert.equal(state.title,"Synthetic FA13 release case");
 const envelope=await p.evaluate(async({scope,pass,expected})=>{
  const name="support-toolbox-cases-v1:"+scope,db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onupgradeneeded=()=>{q.transaction.abort();reject(Error("Missing existing database"))};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
  try{const t=db.transaction(["meta","cases"]),get=k=>new Promise((resolve,reject)=>{const q=t.objectStore(k).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)}),[m,c]=await Promise.all([get("meta"),get("cases")]);const text=JSON.stringify([m,c,Object.entries(localStorage),Object.entries(sessionStorage)]);return {count:c.length,id:c[0]?.id,revision:c[0]?.revision,fields:Object.keys(c[0]||{}).sort(),iv:c[0]?.iv.length,encrypted:c[0]?.cipher instanceof Uint8Array,metaCount:m[0]?.count,choice:localStorage.getItem(name+":choice"),plaintext:[pass,expected.title,expected.symptoms,expected.environment,expected.reference,expected.objective].some(x=>text.includes(x))}}finally{db.close()}
 },{scope:host,pass,expected});
 assert.deepEqual(envelope,{count:1,id:expected.id,revision:expected.revision,fields:["cipher","id","iv","revision","size","version"],iv:12,encrypted:true,metaCount:1,choice:"active",plaintext:false});
 console.log("OT45 FULL RECORD AND ENVELOPE VERIFIED revision="+expected.revision);
}
async function prepare(p,v){await settings(p);await p.locator("#offline-enable").click();await p.waitForFunction(()=>["Offline cache prepared","Ready for offline use"].includes(document.querySelector("#offline-indicator").textContent),null,{timeout:60000});await p.reload({waitUntil:"load"});await ready(p,v);assert.deepEqual(Object.values(await cache(p)),[113])}
async function seed(){await allAssets(baseline);await headers(baseline);await notFound();await validators(baseline,true);const c=await setup(),p=dialogs(c.pages()[0]||await c.newPage());const guard=observeNetwork(c);try{await p.goto(host);assert.match(await p.locator("footer").textContent(),/v1\.8\.1-rc\.1/);await prepare(p,prev);await exactSnapshot(p,baseline,prev);const id=await save(p);await intact(p,id);const prefs=await p.evaluate(()=>{const id=toolboxRegistry[0].id;toolboxPreferences.toggle(id);toolboxPreferences.setHistory(true);toolboxPreferences.visit(id);localStorage.setItem("toolbox-theme","light");return {state:toolboxPreferences.get(),theme:localStorage.getItem("toolbox-theme"),id}});assert.deepEqual(prefs.state.favourites,[prefs.id]);assert.deepEqual(prefs.state.recent,[prefs.id]);assert.equal(prefs.state.historyEnabled,true);assert.equal(prefs.theme,"light");fs.writeFileSync(profile+"-preferences.json",JSON.stringify(prefs),{mode:0o600});fs.writeFileSync(profile+"-id",id);guard();console.log("BASELINE SEEDED "+host+" 113 assets, fictional case and preferences");}finally{await c.close()}}

const watched=[...assetList(candidate),"sw.js"].filter(p=>sha(read(baseline,p))!==sha(read(candidate,p)));
assert.ok(watched.includes("sw.js")&&watched.includes("index.html"));assert.equal(assetList(candidate).length,113);
const expectedWatched=["about/index.html","assets/js/calculators-ui.js","assets/js/calculators.js","assets/js/case-session.js","assets/js/case-storage.js","assets/js/case-ui.js","assets/js/connected.js","assets/js/data.js","assets/js/help-data.js","assets/js/help-topics.js","assets/js/help-ui.js","assets/js/investigation-data-parser.js","assets/js/log-ui.js","assets/js/offline-ui.js","assets/js/preferences.js","assets/js/sql-advanced-ui.js","assets/js/sql-scratchpad-ui.js","assets/js/workspace-ui.js","index.html","legal/index.html","sw.js"];
assert.equal(watched.length,21);assert.deepEqual([...watched].sort(),expectedWatched);
assert.deepEqual(assetList(baseline),assetList(candidate));
const snapshot=read(candidate,"sw.js").toString().match(/const SNAPSHOT="([a-f0-9]{64})"/)[1];
assert.equal(snapshot,"65df181d775592b3562b29c99d49797ee301eca44103b1058542e213d431572c");
const manifest=JSON.parse(read(candidate,"sw.js").toString().match(/const ASSET_DIGESTS=Object\.freeze\((\{[\s\S]*?\})\);/)[1]);
assert.deepEqual(manifest,Object.fromEntries(assetList(candidate).map(p=>[p,sha(read(candidate,p))])));
assert.equal(sha(JSON.stringify(manifest)),snapshot);
const cacheKey=v=>prefix()+v+(v===version?"::"+snapshot:"");
const urlFor=p=>new URL(p.endsWith("index.html")?p.slice(0,-10):p,host).href;
const meta=r=>Object.fromEntries(["etag","cache-control","age","cf-cache-status","last-modified","vary","content-type"].map(k=>[k,r.headers.get(k)]));
async function validators(root,seedPhase=false){
 const old=seedPhase?{}:JSON.parse(fs.readFileSync(profile+"-validators","utf8")),out={};
 for(const p of watched){
  const url=urlFor(p),r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(15000)}),body=Buffer.from(await r.arrayBuffer());requireRepresentation(root,p,r.status,sha(body));out[p]=meta(r);
  if(!seedPhase&&old[p]?.etag){
   const q=await fetch(url,{redirect:"manual",headers:{"If-None-Match":old[p].etag,"Cache-Control":"no-cache"},signal:AbortSignal.timeout(15000)});assert.equal(q.status,200,p+" changed resource must not revalidate as old representation");assert.equal(sha(Buffer.from(await q.arrayBuffer())),sha(read(root,p)),p+" conditional mismatch");console.log("FA13 CONDITIONAL "+JSON.stringify({p,old:old[p],status:q.status,new:meta(q)}));
  }
  console.log("FA13 ORDINARY "+JSON.stringify({p,phase:seedPhase?"baseline":"candidate",status:r.status,headers:out[p]}));
 }
 if(seedPhase)fs.writeFileSync(profile+"-validators",JSON.stringify(out));
}
async function stableDeployment(){let last="",consecutive=0,end=Date.now()+360000;while(Date.now()<end){try{await allAssets(candidate);await validators(candidate);await headers(candidate);await notFound();consecutive++;console.log("FA13 STABLE SWEEP "+consecutive+"/2 "+host);if(consecutive===2)return;await new Promise(r=>setTimeout(r,3000))}catch(e){if(!(e instanceof PropagationPending)){console.log("OT45 HARD STOP "+e.message);throw e}consecutive=0;last=e.message;console.log("FA13 DEPLOYMENT NOT SETTLED "+last);await new Promise(r=>setTimeout(r,5000))}}throw Error("Stable deployment not verified: "+last)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function attachDiagnostics(c,p){
 const events=[],record=(type,x)=>{const item={time:new Date().toISOString(),type,...x};events.push(item);console.log("FA13 EVENT "+JSON.stringify(item))};
 await c.addInitScript(scope=>{window.__fa13Failures=[];const here=new URL(location.href),base=new URL(scope);if(here.origin!==base.origin||!here.pathname.startsWith(base.pathname))return;if(!navigator.serviceWorker)throw Error("OT45 diagnostic: Service Worker API unavailable in application document");navigator.serviceWorker.addEventListener("message",e=>{if(e.data?.type==="TOOLBOX_INSTALL_FAILURE")window.__fa13Failures.push({version:e.data.version,code:e.data.code,asset:e.data.asset})})},host);
 c.on("response",r=>{const u=r.url();if(watched.some(x=>u===urlFor(x))){const h=r.headers();record("browser-response",{url:u,status:r.status(),worker:!!r.request().serviceWorker(),fromServiceWorker:r.fromServiceWorker(),etag:h.etag||null,cacheControl:h["cache-control"]||null,cfCache:h["cf-cache-status"]||null})}});
 c.on("requestfailed",r=>{if(r.url().startsWith(host))record("browser-request-failure",{url:r.url(),error:r.failure()?.errorText})});
 c.on("serviceworker",w=>record("worker-target",{url:w.url()}));
 p.on("console",m=>{if(m.text().startsWith("Toolbox offline setup failed:"))record("worker-console",{message:m.text()})});
 try{const cdp=await c.newCDPSession(p);cdp.on("ServiceWorker.workerVersionUpdated",({versions})=>{for(const w of versions)record("lifecycle",{versionId:w.versionId,status:w.status,runningStatus:w.runningStatus,scriptURL:w.scriptURL})});cdp.on("ServiceWorker.workerErrorReported",({errorMessage:e})=>record("worker-error",{message:e.errorMessage,sourceURL:e.sourceURL}));await cdp.send("ServiceWorker.enable");console.log("FA13 CDP lifecycle enabled; worker-script network events may not be observable in page/context telemetry")}catch(e){console.log("FA13 CDP lifecycle unavailable: "+e.message)}
 return events;
}
const prefix=()=> "support-toolbox::"+host+"::";
async function state(p){return p.evaluate(async({prefix})=>{const r=await navigator.serviceWorker.getRegistration(),w=x=>x?{state:x.state,scriptURL:x.scriptURL}:null;return {online:navigator.onLine,controller:w(navigator.serviceWorker.controller),active:w(r?.active),waiting:w(r?.waiting),installing:w(r?.installing),updateViaCache:r?.updateViaCache,caches:Object.fromEntries(await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)).map(async k=>[k,(await(await caches.open(k)).keys()).length]))),consent:localStorage.getItem("support-toolbox-offline-enabled"),indicator:document.querySelector("#offline-indicator")?.textContent,detail:document.querySelector("#offline-status")?.textContent,failures:window.__fa13Failures||[]}}, {prefix:prefix()})}
async function exactSnapshot(p,root,v){const expected=Object.fromEntries(assetList(root).map(x=>[new URL(x,host).href,sha(read(root,x))]));const actual=await p.evaluate(async({name,expected})=>{const names=await caches.keys();if(!names.includes(name))return {error:"missing cache"};const c=await caches.open(name),keys=await c.keys(),out={};for(const k of keys){if(!Object.hasOwn(expected,k.url)){out[k.url]="unexpected";continue}const b=await(await c.match(k,{ignoreVary:true})).arrayBuffer();out[k.url]=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("")}return out},{name:cacheKey(v),expected});assert.equal(Object.keys(actual).length,113,"snapshot key count");for(const [u,h] of Object.entries(expected))assert.equal(actual[u],h,"snapshot mismatch "+u);console.log("FA13 SNAPSHOT exact keys and SHA256 "+v+" 113/113 "+host)}
async function preservedPreferences(p){const expected=JSON.parse(fs.readFileSync(profile+"-preferences.json","utf8"));assert.deepEqual(await p.evaluate(()=>toolboxPreferences.get()),expected.state);assert.equal(await p.evaluate(()=>localStorage.getItem("toolbox-theme")),expected.theme)}
async function preserved(p,id){await intact(p,id);await preservedPreferences(p);assert.equal(await p.evaluate(()=>toolboxPreferences.get().favourites.length),1);assert.equal(await p.evaluate(()=>localStorage.getItem("toolbox-theme")),"light");assert.equal(await p.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await p.evaluate(()=>toolboxPreferences.get().historyEnabled),true)}
async function upgrade(p,id){
 const start=Date.now(),overall=start+480000,oldName=cacheKey(prev),newName=cacheKey(version);
 const waiting=s=>s.waiting?.state==="installed"&&!s.installing&&s.caches[oldName]===113&&s.caches[newName]===113&&Object.keys(s.caches).length===2;
 await exactSnapshot(p,baseline,prev);await preserved(p,id);
 let finalState=null;
 for(let attempt=1;attempt<=3&&Date.now()<overall;attempt++){
  const begin=Date.now(),end=Math.min(overall,begin+180000);
  const prior=await state(p);console.log("FA13 ATTEMPT "+JSON.stringify({attempt,prior}));
  const failureCount=prior.failures.length;let stable=0,last="",lastChange=Date.now();
  // Do not issue a second update while one is installing or waiting.
  if(!prior.installing&&!prior.waiting){
   // Launch update asynchronously so observation deadline includes a slow network/update promise.
   await p.evaluate(()=>{window.__fa13Update="pending";navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>window.__fa13Update="resolved",e=>window.__fa13Update=e.name+": "+e.message)});
  }
  while(Date.now()<end){
   const s=await state(p);finalState=s;const result=await p.evaluate(()=>window.__fa13Update||"not called");
   const sig=JSON.stringify({s,result});if(sig!==last){console.log("FA13 PROGRESS "+JSON.stringify({attempt,elapsed:Date.now()-begin,state:s,update:result}));last=sig;lastChange=Date.now()}
   assert.equal(s.caches[oldName],113,"accepted cache lost/incomplete before activation");assert.equal(s.consent,"1","offline consent changed");assert.equal(await p.evaluate(()=>document.querySelector("footer").textContent.includes("1.8.1-rc.1")),true,"old controlled page changed");
   if(waiting(s)){if(!stable)stable=Date.now();if(Date.now()-stable>=500){await exactSnapshot(p,baseline,prev);await exactSnapshot(p,candidate,version);await preserved(p,id);console.log("FA13 WAITING VERIFIED "+JSON.stringify({attempt,elapsed:Date.now()-start,state:s}));return}}else stable=0;
   if(!s.installing&&!s.waiting&&result!=="pending"&&Date.now()-lastChange>=5000){console.log("FA13 SETTLED WITHOUT WAITING "+JSON.stringify({attempt,classification:s.failures.length>failureCount?"installation rejection":"no new worker / update error",state:s,update:result}));break}
   await sleep(250);
  }
  const s=await state(p);console.log("FA13 ATTEMPT END "+JSON.stringify({attempt,state:s,elapsed:Date.now()-start}));await preserved(p,id);await exactSnapshot(p,baseline,prev);
  // Retry only after settled worker and stable exact deployment; ongoing installs are observed, not replaced.
  if(attempt<3&&Date.now()<overall&&!s.installing&&!s.waiting){await allAssets(candidate);await validators(candidate);await sleep(1000)}
 }
 console.log("FA13 FINAL UNCONFIRMED "+JSON.stringify(finalState));throw Error("Mandatory complete waiting snapshot not verified within bounded attempts")
}

async function observe(){await stableDeployment();
let n=0;const check=async(name,fn)=>{await fn();n++;console.log("PASS LIVE "+name)};
let c=await setup(),p=dialogs(c.pages()[0]||await c.newPage()),id=fs.readFileSync(profile+"-id","utf8"),guard=observeNetwork(c);
try{
await attachDiagnostics(c,p);
await check("accepted cached version accessible offline on actual origin",async()=>{await c.setOffline(true);await p.goto(host);assert.match(await p.locator("footer").textContent(),/v1\.8\.1-rc\.1/);await intact(p,id);await c.setOffline(false)});
await check("real origin candidate update waits with both complete snapshots",async()=>{await settings(p);await upgrade(p,id)});
await check("second controlled tab retains old version",async()=>{const q=dialogs(await c.newPage());await c.setOffline(true);await q.goto(host);assert.match(await q.locator("footer").textContent(),/v1\.8\.1-rc\.1/);await c.setOffline(false);await q.close()});
guard();await c.close();c=await setup();p=dialogs(c.pages()[0]||await c.newPage());guard=observeNetwork(c);await attachDiagnostics(c,p);await p.goto(host);
await check("new version activates, preserves encrypted case and preferences",async()=>{await p.waitForFunction(()=>document.querySelector("footer").textContent.includes("1.9.9-rc.1"),null,{timeout:60000});await ready(p,version);const counts=await cache(p);assert.ok(Object.entries(counts).some(([k,v])=>k===cacheKey(version)&&v===113));assert.equal(Object.keys(counts).length,1);await intact(p,id);assert.equal(await p.evaluate(()=>toolboxPreferences.get().favourites.length),1);assert.equal(await p.evaluate(()=>localStorage.getItem("toolbox-theme")),"light");await preserved(p,id);await exactSnapshot(p,candidate,version)});
await check("wrong passphrase refusal and complete committed record",async()=>{await p.evaluate(async scope=>{const a=toolboxCaseStorage.createAdapter({scope});try{if(a.choice()!=="locked"||a.isUnlocked())throw Error("Unexpected initial state");let refused=false;try{await a.unlock("OT45 deliberately incorrect passphrase")}catch{refused=true}if(!refused||a.isUnlocked()||a.choice()!=="locked")throw Error("Wrong passphrase accepted");let loadRefused=false;try{await a.list()}catch{loadRefused=true}if(!loadRefused)throw Error("Locked list disclosed")}finally{a.dispose()}},host);await intact(p,id)});
await check("corrected legal notice offline",async()=>{await c.setOffline(true);await p.goto(host+"legal/");const s=await p.locator("body").innerText();for(const w of ["113 fixed application assets","Saved cases may be lost","Data protection complaints","30 days","without completing an internal review","do not guarantee secure erasure"])assert.ok(s.includes(w),w);await p.goto(host+"about/");assert.match(await p.locator("footer").textContent(),/1\.9\.9-rc\.1/);await c.setOffline(false)});
await check("removing only cache preserves case across reload",async()=>{await p.goto(host);await settings(p);await p.locator("#offline-remove").click();await p.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("Application cache removed"));assert.deepEqual(await cache(p),{});await intact(p,id);await p.reload();await intact(p,id);await assertWithdrawn(p);await preservedPreferences(p);assert.equal(await p.evaluate(()=>toolboxPreferences.get().favourites.length),1);assert.equal(await p.evaluate(()=>toolboxPreferences.get().historyEnabled),true);assert.equal(await p.evaluate(()=>localStorage.getItem("toolbox-theme")),"light")});
guard();
}finally{await c.close()}
const browser=await chromium.launch({channel:"chrome",headless:true});const ctx=await browser.newContext(),f=dialogs(await ctx.newPage()),external=[],errs=[];let local404Phase=false;const freshGuard=observeNetwork(ctx,()=>local404Phase);ctx.on("request",r=>{if(!r.url().startsWith(host))external.push(r.url())});f.on("pageerror",e=>errs.push(e.message));
try{await f.goto(host);
await check("fresh privacy defaults",async()=>assert.equal(await f.evaluate(async()=>!navigator.serviceWorker.controller&&(await navigator.serviceWorker.getRegistrations()).length===0&&(await caches.keys()).length===0&&!toolboxPreferences.get().historyEnabled&&(await indexedDB.databases()).length===0),true));
await check("fresh notice links and reflow",async()=>{await f.goto(host+"legal/");assert.ok(await f.locator('a[href="mailto:the-support-toolbox@amateur-fools.co.uk"]').count());assert.ok(await f.locator('a[href="https://ico.org.uk/make-a-complaint/"]').count());assert.equal(await f.locator("form,input,iframe").count(),0);for(const w of [320,390,1280]){await f.setViewportSize({width:w,height:800});assert.ok(await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}await f.keyboard.press("Tab");assert.equal(await f.evaluate(()=>document.activeElement.getAttribute("href")),"#content")});
await check("fresh 113 asset opt-in",async()=>{await f.goto(host);await prepare(f,version);await exactSnapshot(f,candidate,version)});
await check("offline specialist log worker and explicit connected transfer",async()=>{
 await ctx.setOffline(true);try{
 await f.goto(host);await f.locator("#search").fill("Advanced Log Explorer");await f.locator("#open-advanced-log-explorer").click();const panel=f.locator("#sql-root"),field=n=>panel.getByLabel(n,{exact:true}),btn=n=>panel.getByRole("button",{name:n,exact:true}),done=()=>panel.getByText("Completed. Review coverage, limits and evidence before relying on results.",{exact:true}).waitFor();
 await panel.getByText("Local worker ready.",{exact:true}).waitFor();await field("Paste log text").fill("2026-12-07T10:00:00Z ERROR synthetic");await btn("Import source").click();await done();await field("Log analysis mode").selectOption("errors");await btn("Process").click();await done();assert.equal(JSON.parse(await field("Result details (review before use)").inputValue()).faultCount,1);
 await f.goto(host);await f.locator("#search").fill("Network Investigation Manager");await f.locator("#open-network-investigation-manager").click();await panel.locator("#investigation-input").fill(JSON.stringify({source:"Manually supplied TLS certificate evidence",nameObservation:"Matching DNS SAN shown",secondsUntilStatedExpiry:-60,subject:"PRIVATE OT45 TLS"}));await btn("Add imported evidence").click();const connected=f.locator("#connected-panel"),send=()=>connected.getByRole("button",{name:"Send output to…",exact:true}).click();await connected.locator("select").selectOption("support-case-workbench");await send();assert.equal(await f.locator("#preview-title").textContent(),"Network Investigation Manager");await panel.locator("#investigation-reviewed").check();const exact=await panel.locator("#investigation-handover").inputValue();assert.ok(exact&&!exact.includes("PRIVATE OT45 TLS"));await send();assert.equal(await f.locator("#preview-title").textContent(),"Support Case Workbench");await field("New case title").fill("OT45 temporary route case");await btn("Create case").click();await btn("Evidence register").click();assert.equal(await field("Review and summarise; do not copy raw data automatically").inputValue(),exact);assert.equal(await field("Summary / step").inputValue(),"");await panel.getByText("0 records · page 1 of 1",{exact:true}).waitFor();await field("Summary / step").fill("OT45 reviewed synthetic summary");await btn("Add item").click();await panel.getByText("OT45 reviewed synthetic summary",{exact:true}).waitFor();assert.equal(await f.evaluate(async()=>(await indexedDB.databases()).filter(x=>x.name.startsWith("support-toolbox-cases")).length),0);
 }finally{await ctx.setOffline(false)}
});
await check("fresh offline legal notice and no unintended egress",async()=>{await ctx.setOffline(true);await f.goto(host+"legal/");assert.ok((await f.locator("body").innerText()).includes("Data protection complaints"));await ctx.setOffline(false);assert.deepEqual(external,[]);assert.deepEqual(errs,[])});
await check("candidate 404 navigation, branding and source links",async()=>{
 // The 404 selects GitHub subpath by literal hostname. Loopback subdirectory cannot reproduce that hostname without changing the browser network. Verify real local root link behavior, and retain actual-host assertion for later activation.
 await f.goto(host);
 await f.evaluate(async()=>{localStorage.setItem("ot45-unrelated-canary","preserve");const c=await caches.open("ot45-unrelated-canary");await c.put(new URL("ot45-canary",document.baseURI),new Response("preserve"))});
 await settings(f);await f.locator("#offline-remove").click();await f.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("Application cache removed"));await f.reload();await assertWithdrawn(f,true);assert.equal(await f.evaluate(()=>toolboxPreferences.get().historyEnabled),false);await f.goto(host+"about/");assert.equal(await f.locator('a[href="https://github.com/Amateurfool/the-support-toolbox"]').count()>0,true);assert.equal(await f.locator('a[href="https://github.com/Amateurfool/the-support-toolbox/blob/main/LICENSE"]').count()>0,true);
 local404Phase=true;const q=await f.goto(host+"fa13-fictional-missing/nested/");assert.equal(q.status(),404);await f.locator("#home").waitFor();const expected=rehearsal?new URL("/",host).href:host;assert.equal(await f.locator("#home").evaluate(a=>a.href),expected);
 if(!rehearsal||cloud)assert.ok(await f.locator("#brand").evaluate(im=>im.complete&&im.naturalWidth>0));else console.log("OT45 local subdirectory 404 hostname/branding limit; actual GitHub verification mandatory");
});
freshGuard();
}finally{await ctx.close();await browser.close()}console.log("OT45 BROWSER RESULT "+host+" "+n+"/13");assert.equal(n,13)}

async function assertWithdrawn(p,canary=false){
 const state=await p.evaluate(async({scope,canary})=>{
  const prefix="support-toolbox::"+scope+"::",keys=await caches.keys(),regs=await navigator.serviceWorker.getRegistrations();
  const ownController=navigator.serviceWorker.controller?.scriptURL===new URL("sw.js",scope).href;
  return {ownedCache:keys.some(k=>k.startsWith(prefix)),ownedRegistration:regs.some(r=>r.scope===scope),ownController,enabled:localStorage.getItem("support-toolbox-offline-enabled"),disabled:localStorage.getItem("support-toolbox-offline-disabled"),canary:canary?{storage:localStorage.getItem("ot45-unrelated-canary"),cache:keys.includes("ot45-unrelated-canary")?await (await (await caches.open("ot45-unrelated-canary")).match(new URL("ot45-canary",scope)))?.text():null,caseDatabases:(await indexedDB.databases()).filter(x=>x.name.startsWith("support-toolbox-cases")).length}:null}
 },{scope:host,canary});
 assert.deepEqual(state,{ownedCache:false,ownedRegistration:false,ownController:false,enabled:null,disabled:"1",canary:canary?{storage:"preserve",cache:"preserve",caseDatabases:0}:null});
 console.log("OT45 SCOPED WITHDRAWAL VERIFIED");
}
function observeNetwork(c,local404Phase=()=>false){
 const external=[],errors=[];const page=p=>p.on("pageerror",e=>{errors.push(e.message);console.log("OT45 PAGE ERROR "+JSON.stringify({page:p.url(),message:e.message,stack:e.stack||null}))});c.on("page",page);for(const p of c.pages())page(p);
 c.on("request",r=>{
  const u=new URL(r.url()),base=new URL(host);
  if(u.origin===base.origin&&u.pathname.startsWith(base.pathname))return;
  const knownLoopback404=rehearsal&&!cloud&&local404Phase()&&base.hostname==="127.0.0.1"&&u.origin===base.origin&&!u.search&&["/assets/images/branding/logo.webp","/assets/images/branding/workstation.webp","/assets/images/branding/icon-32.png"].includes(u.pathname);
  if(knownLoopback404){console.log("OT45 QUALIFIED LOOPBACK 404 RESOURCE "+u.pathname);return}
  external.push(r.url())
 });
 return ()=>{assert.deepEqual(external,[],"unexpected external or out-of-scope requests");assert.deepEqual(errors,[],"uncaught browser errors");console.log("OT45 NETWORK OBSERVATION PASS")};
}
const acceptedMain="8f45b8eb11662259e5826cb4e93d50da83657037",acceptedCandidate="f3e39976d4b89719de12b1a85bb4c4a4cefbc5b7",acceptedTree="cf71e2325201dcaa6a1b29539c723b847e9b0e79";
async function barrier(readRef,deadline,clock=Date.now,pause=sleep){
 while(clock()<deadline){const r=await readRef();if(r.sha!==acceptedMain){assert.equal(r.tree,acceptedTree,"unexpected publication tree");assert.equal(r.base,acceptedMain,"unexpected publication base");assert.equal(r.head,acceptedCandidate,"unexpected publication candidate");assert.ok(clock()<deadline,"late publication");return r}await pause(250)}
 throw Error("Readiness barrier expired without publication");
}
function marker(){
 return {scope:new URL(host).pathname,host,mode:rehearsal?"isolated-rehearsal":"live",run:process.env.GITHUB_RUN_ID||"local",job:process.env.GITHUB_JOB||"local",operations:process.env.GITHUB_SHA||"local",candidate:acceptedCandidate,tree:acceptedTree,baseline:"b9df7e80372001a327d4990cbba183cc713f8010",main:acceptedMain,snapshot,assets:113,readyAt:new Date().toISOString(),deadlineMs:600000}
}
function writeReady(){
 const m=marker();fs.mkdirSync("ot45-evidence",{recursive:true});fs.writeFileSync("ot45-evidence/ready.json",JSON.stringify(m,null,2));console.log("OT45 READY "+JSON.stringify(m));return m
}
function validateMarker(m){
 const expected=marker();for(const k of ["scope","host","mode","run","job","operations","candidate","tree","baseline","main","snapshot","assets","deadlineMs"])assert.equal(m[k],expected[k],"readiness marker "+k);const t=Date.parse(m.readyAt);assert.ok(Number.isFinite(t)&&t<=Date.now()&&Date.now()<t+m.deadlineMs,"readiness marker expired or invalid");return t+m.deadlineMs
}
function readMain(){
 const {execFileSync}=require("node:child_process");const api=endpoint=>JSON.parse(execFileSync("gh",["api","repos/Amateurfool/the-support-toolbox/"+endpoint],{encoding:"utf8",timeout:15000,stdio:["ignore","pipe","pipe"]}));
 const sha=api("git/ref/heads/main").object.sha;if(sha===acceptedMain)return {sha};
 const c=api("git/commits/"+sha);assert.equal(c.sha,sha);assert.equal(c.parents.length,2,"expected reviewed merge commit");assert.equal(api("git/ref/heads/main").object.sha,sha,"main changed during inspection");return {sha,tree:c.tree.sha,base:c.parents[0].sha,head:c.parents[1].sha}
}
async function liveSeed(){
 assert.equal(readMain().sha,acceptedMain);await seed();assert.equal(readMain().sha,acceptedMain);writeReady()
}
async function liveObserve(){
 const m=JSON.parse(fs.readFileSync("ot45-evidence/ready.json","utf8"));const deadline=validateMarker(m);const result=await barrier(async()=>readMain(),deadline,Date.now,()=>sleep(10000));console.log("OT45 APPROVED MERGE IDENTITY "+JSON.stringify(result));await observe();assert.deepEqual(readMain(),result,"main changed during actual verification")
}
async function barrierNegativeTests(){
 assert.throws(()=>requireRepresentation(candidate,"sw.js",200,sha(read(baseline,"sw.js"))),PropagationPending);
 assert.throws(()=>requireRepresentation(candidate,"sw.js",503,""),PropagationPending);
 assert.throws(()=>requireRepresentation(candidate,"sw.js",200,"unknown-digest"),e=>!(e instanceof PropagationPending)&&e.code==="ERR_ASSERTION");
 assert.throws(()=>requireRepresentation(candidate,"sw.js",403,""),e=>!(e instanceof PropagationPending)&&e.code==="ERR_ASSERTION");
 assert.doesNotThrow(()=>requireRepresentation(candidate,"sw.js",200,sha(read(candidate,"sw.js"))));
 console.log("OT45 PROPAGATION CLASSIFICATION 5/5 PASS");
 let now=0;await assert.rejects(()=>barrier(async()=>({sha:acceptedMain}),750,()=>now,async()=>{now+=250}),/expired/);assert.equal(now,750);
 await assert.rejects(()=>barrier(async()=>({sha:"unexpected",tree:"bad",base:acceptedMain,head:acceptedCandidate}),Date.now()+1000),/unexpected publication tree/);
 await assert.rejects(()=>barrier(async()=>({sha:"unexpected",tree:acceptedTree,base:"bad",head:acceptedCandidate}),Date.now()+1000),/unexpected publication base/);
 await assert.rejects(()=>barrier(async()=>({sha:"unexpected",tree:acceptedTree,base:acceptedMain,head:"bad"}),Date.now()+1000),/unexpected publication candidate/);
 const m=marker();assert.ok(validateMarker(m)>Date.now());assert.throws(()=>validateMarker({...m,tree:"bad"}),/readiness marker tree/);assert.throws(()=>validateMarker({...m,readyAt:new Date(Date.now()-601000).toISOString()}),/expired/);
 console.log("OT45 BARRIER NEGATIVE 4/4 PASS");console.log("OT45 MARKER VALIDATION 3/3 PASS");
}

async function rehearse(){
 const http=require("node:http"),scope=process.env.DIAG_SCOPE||"/";let tree=baseline,staleWorker=1;
 const rules=fs.readFileSync(path.join(candidate,"_headers"),"utf8").trim().split(/\n(?=\/)/).map(b=>b.trim().split("\n"));
 const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon"};
 const server=http.createServer((req,res)=>{const u=new URL(req.url,"http://localhost"),route=u.pathname.slice(scope.length-1);let p=route.endsWith("/")?route+"index.html":route;
  if(cloud&&route.endsWith("/index.html")){res.writeHead(302,{Location:u.pathname.slice(0,-10)}).end();return}
  let root=tree;if(tree===candidate&&p==="/sw.js"&&req.headers["service-worker"]==="script"&&staleWorker>0){root=baseline;staleWorker--;console.log("REHEARSAL deliberately stale worker response")}
  const f=path.resolve(root,"."+p);if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404,{"Content-Type":"text/html; charset=utf-8"}).end(read(tree,"404.html"));return}
  const bytes=fs.readFileSync(f),etag='"'+sha(bytes)+'"',h={"Content-Type":mime[path.extname(f)],"Cache-Control":"public, max-age=0, must-revalidate","ETag":etag};
  if(cloud)for(const [rule,...lines] of rules)if(rule==="/*"||rule===p)for(const l of lines){const i=l.indexOf(":"),k=l.slice(0,i).trim(),v=l.slice(i+1).trim();h[k]=h[k]?h[k]+", "+v:v}
  const status=req.headers["if-none-match"]===etag?304:200;res.writeHead(status,h).end(status===304?undefined:bytes)
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));host="http://127.0.0.1:"+server.address().port+scope;
 try{
 await seed();await barrierNegativeTests();
 const ready=writeReady();
 let polls=0;const observed=await barrier(async()=>{polls++;if(polls<3)return {sha:acceptedMain};tree=candidate;return {sha:"fictional-isolated-merge",tree:acceptedTree,base:acceptedMain,head:acceptedCandidate}},validateMarker(ready));assert.equal(polls,3);assert.equal(observed.sha,"fictional-isolated-merge");console.log("OT45 BARRIER SUCCESS: seed before simulated publication, exact tree and parents");
 await observe();assert.equal(staleWorker,0,"stale-worker rehearsal not reached");console.log("OT45 REHEARSAL PASSED "+scope);
 }finally{server.close()}
}


async function notFound(){const r=await get(new URL("fa13-fictional-missing/nested/",host));assert.equal(r.status,404);assert.match(await r.text(),/Well, that's not in the toolbox/);console.log("FA13 HTTP 404 PASS "+host)}
async function baselineOnly(){
 assert.ok(!rehearsal);
 await allAssets(baseline);await headers(baseline);await notFound();await validators(baseline,true);
 const browser=await chromium.launch({channel:"chrome",headless:true});const c=await browser.newContext({viewport:{width:1280,height:800}}),p=await c.newPage(),external=[],errors=[];
 c.on("request",r=>{if(!r.url().startsWith(host))external.push(r.url())});p.on("pageerror",e=>errors.push(e.message));
 try{
  const r=await p.goto(host,{waitUntil:"load"});assert.equal(r.status(),200);assert.match(await p.locator("footer").textContent(),/v1\.8\.1-rc\.1/);assert.equal(await p.locator("#home-tool-count").textContent(),"201");
  await p.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
  assert.equal(await p.evaluate(async()=>!navigator.serviceWorker.controller&&(await navigator.serviceWorker.getRegistrations()).length===0&&(await caches.keys()).length===0&&!toolboxPreferences.get().historyEnabled&&(await indexedDB.databases()).length===0),true);
  for(const segment of ["about/","legal/"]){const r=await p.goto(host+segment);assert.equal(r.status(),200);assert.match(await p.locator("footer").textContent(),/1\.8\.1-rc\.1/)}
  const r404=await p.goto(host+"fa13-fictional-missing/nested/");assert.equal(r404.status(),404);await p.locator("#home").waitFor();assert.equal(await p.locator("#home").evaluate(a=>a.href),host);assert.ok(await p.locator("#brand").evaluate(im=>im.complete&&im.naturalWidth>0));
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 }finally{await c.close();await browser.close()}
 console.log("FA13 BASELINE READ-ONLY PASS "+host+"; 114 assets, 10 sampled policy resources, "+watched.length+" changed resource validators, fresh navigation/consent/404; no actual profile opt-in");
}

(async()=>{if(rehearsal)await rehearse();else if(process.argv[2]==="live-seed")await liveSeed();else if(process.argv[2]==="live-observe")await liveObserve();else throw Error("invalid mode")})().catch(e=>{console.error(e);process.exitCode=1});
