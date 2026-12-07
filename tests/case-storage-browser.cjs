"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const base=path.resolve(__dirname,".."),server=http.createServer((req,res)=>{const p=new URL(req.url,"http://localhost").pathname,f=path.resolve(base,"."+p);if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()||![".html",".js"].includes(path.extname(f))){res.writeHead(404).end();return}res.writeHead(200,{"Content-Type":path.extname(f)===".js"?"text/javascript":"text/html","Content-Security-Policy":"default-src 'none'; script-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'","Cache-Control":"no-store"});fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port+"/tests/fixtures/case-storage.html",browser=await chromium.launch({channel:"chrome",headless:true});try{const context=await browser.newContext(),p=await context.newPage(),q=await context.newPage();await p.goto(url);await q.goto(url);const pass="synthetic testing passphrase only";
let n=0;async function check(name,fn){await fn();console.log("PASS",++n,name)}
await check("default temporary: no database, no marker, no payload write",async()=>{assert.deepEqual(await p.evaluate(async()=>{window.a=toolboxCaseStorage.createAdapter({scope:"synthetic"});return [a.choice(),(await indexedDB.databases()).length,localStorage.length]}),["temporary",0,0])});
await check("explicit opt-in required",async()=>{assert.equal(await p.evaluate(async(pass)=>{try{await a.setup(pass,false);return false}catch{return a.choice()==="temporary"}},pass),true)});
await check("create empty encrypted workspace",async()=>{assert.deepEqual(await p.evaluate(async(pass)=>{await a.setup(pass,true);return [a.isUnlocked(),(await a.list()).count]},pass),[true,0])});
await check("explicit first save; temporary notes and staging excluded",async()=>{assert.equal(await p.evaluate(async()=>{window.s=toolboxCaseSession.createSession({storage:a});s.replace(toolboxCaseModel.create("synthetic case secret title"));s.setBuffer("private","synthetic private marker");s.receive("synthetic raw staging marker");try{s.save();return false}catch{}await s.save(true);window.id=s.get().id;return (await a.list()).count===1}),true)});
await check("stored ciphertext only, no passphrase, key, title or private buffers",async()=>{const result=await p.evaluate(async()=>{const db=await new Promise((r,j)=>{const o=indexedDB.open("support-toolbox-cases-v1:synthetic");o.onsuccess=()=>r(o.result);o.onerror=j});try{const t=db.transaction(["meta","cases"]),get=s=>new Promise((r,j)=>{const x=t.objectStore(s).getAll();x.onsuccess=()=>r(x.result);x.onerror=j});const [m,c]=await Promise.all([get("meta"),get("cases")]);return {text:JSON.stringify([m,c,localStorage]),envelope:Object.keys(c[0]).sort(),iv:c[0].iv.length}}finally{db.close()}});assert.deepEqual(result.envelope,["cipher","id","iv","revision","size","version"]);assert.equal(result.iv,12);for(const secret of [pass,"synthetic case secret title","synthetic private marker","synthetic raw staging marker"])assert.equal(result.text.includes(secret),false)});
await check("second tab unlock and stale revision conflict",async()=>{const id=await p.evaluate(()=>window.id);await q.evaluate(async({pass,id})=>{window.b=toolboxCaseStorage.createAdapter({scope:"synthetic"});await b.unlock(pass);window.old=await b.load(id)},{pass,id});await p.evaluate(async()=>{s.edit(c=>toolboxCaseModel.patch(c,{symptoms:"synthetic new revision"}));await s.save()});assert.equal(await q.evaluate(async()=>{try{await b.save(toolboxCaseModel.patch(old,{symptoms:"stale change"}),old.revision);return false}catch(e){return /conflict/.test(e.message)}}),true)});
await check("lock refuses reads and wrong passphrase",async()=>{assert.equal(await q.evaluate(async()=>{b.lock();try{await b.list();return false}catch{}try{await b.unlock("different fictional passphrase");return false}catch{return !b.isUnlocked()}}),true)});
await check("correct unlock and reopen latest record",async()=>{const id=await p.evaluate(()=>window.id);assert.equal(await q.evaluate(async({pass,id})=>{await b.unlock(pass);return (await b.load(id)).symptoms},{pass,id}),"synthetic new revision")});
await check("encrypted review setting persists",async()=>{await q.evaluate(()=>b.setReviewDays(7));assert.equal(await q.evaluate(async(pass)=>{b.lock();return (await b.unlock(pass)).reviewDays},pass),7)});
await check("withdrawal clears database, choice and fences other tab",async()=>{await p.evaluate(()=>{s.destroy(true)});assert.equal(await q.evaluate(async()=>{await b.removeWorkspace(true);return b.choice()==="temporary"&&(await indexedDB.databases()).length===0}),true)});
await check("fresh temporary launch remains storage-free",async()=>{await p.reload();assert.deepEqual(await p.evaluate(async()=>[toolboxCaseStorage.createAdapter({scope:"synthetic"}).choice(),(await indexedDB.databases()).length,localStorage.length]),["temporary",0,0])});
await check("storage denied does not create a case database",async()=>{assert.equal(await p.evaluate(async(pass)=>{const x=toolboxCaseStorage.createAdapter({scope:"denied",storage:{getItem(){throw Error("denied")}}});try{await x.setup(pass,true);return false}catch{return x.choice()==="unavailable"&&!(await indexedDB.databases()).some(d=>d.name.endsWith(":denied"))}finally{x.dispose()}},pass),true)});
await check("50-case boundary, rejection of case 51 and clear all",async()=>{assert.equal(await p.evaluate(async(pass)=>{const x=toolboxCaseStorage.createAdapter({scope:"capacity"});try{await x.setup(pass,true);for(let i=0;i<50;i++)await x.save(toolboxCaseModel.create("Synthetic "+i),null);if((await x.list()).count!==50)return false;try{await x.save(toolboxCaseModel.create("Excess"),null);return false}catch(e){if(!/capacity/.test(e.message))return false}await x.clearAll(true);if(x.isUnlocked())return false;await x.unlock(pass);return (await x.list()).count===0}finally{await x.removeWorkspace(true);x.dispose()}},pass),true)});
await check("tampered ciphertext rejects load, no plaintext recovery",async()=>{assert.equal(await p.evaluate(async(pass)=>{const x=toolboxCaseStorage.createAdapter({scope:"tamper"});try{await x.setup(pass,true);const c=toolboxCaseModel.create("Synthetic tamper test");await x.save(c,null);const db=await new Promise((r,j)=>{const q=indexedDB.open("support-toolbox-cases-v1:tamper");q.onsuccess=()=>r(q.result);q.onerror=j});try{await new Promise((r,j)=>{const t=db.transaction("cases","readwrite"),s=t.objectStore("cases"),q=s.get(c.id);q.onsuccess=()=>{const e=q.result;e.cipher[0]^=1;s.put(e)};t.oncomplete=r;t.onerror=j})}finally{db.close()}try{await x.load(c.id);return false}catch{return true}}finally{await x.removeWorkspace(true);x.dispose()}},pass),true)});
await check("blocked withdrawal stays pending and retry removes database",async()=>{assert.equal(await p.evaluate(async(pass)=>{const x=toolboxCaseStorage.createAdapter({scope:"blocked"});try{await x.setup(pass,true);const db=await new Promise((r,j)=>{const q=indexedDB.open("support-toolbox-cases-v1:blocked");q.onsuccess=()=>r(q.result);q.onerror=j});try{await x.removeWorkspace(true);return false}catch(e){if(!/pending/.test(e.message)||x.choice()!=="removal-pending")return false}finally{db.close()}await x.removeWorkspace(true);return x.choice()==="temporary"&&!(await indexedDB.databases()).some(d=>d.name.endsWith(":blocked"))}finally{x.dispose()}},pass),true)});

await check("8 MiB aggregate and near-capacity unlock/list performance",async()=>{const result=await p.evaluate(async(pass)=>{const M=toolboxCaseModel,x=toolboxCaseStorage.createAdapter({scope:"aggregate"});try{const setupStart=performance.now();await x.setup(pass,true);const setupMs=performance.now()-setupStart;const make=()=>{let c=M.create("Synthetic aggregate");for(let i=0;i<21;i++)c=M.upsert(c,"evidence",{id:M.newId(),text:"界".repeat(4096),source:"Synthetic",locator:"",time:"",classification:"Synthetic",limitations:""});return c};let count=0,bytes=0,rejected=false;for(let i=0;i<50;i++){const c=make(),size=M.bytes(JSON.stringify(c));if(bytes+size>M.L.totalBytes){try{await x.save(c,null)}catch(e){rejected=/capacity/.test(e.message)}break}await x.save(c,null);count++;bytes+=size}x.lock();const start=performance.now();await x.unlock(pass);const unlockMs=performance.now()-start,t=performance.now(),result=await x.list(),listMs=performance.now()-t;return {setupMs,unlockMs,listMs,count,bytes,rejected,actual:result.bytes,actualCount:result.count}}finally{await x.removeWorkspace(true);x.dispose()}},pass);console.log("MEASURE aggregate synthetic",JSON.stringify(result));assert.equal(result.rejected,true);assert.equal(result.bytes,result.actual);assert.equal(result.count,result.actualCount);assert.ok(result.bytes>7*1024*1024);assert.ok(result.unlockMs<15000&&result.listMs<15000)});
await check("unrecognised schema and missing database refuse unlock without destructive recreation",async()=>{assert.equal(await p.evaluate(async(pass)=>{const marker="support-toolbox-cases-v1:future:choice",name="support-toolbox-cases-v1:future";localStorage.setItem(marker,"active");const x=toolboxCaseStorage.createAdapter({scope:"future"});try{try{await x.unlock(pass);return false}catch{}if((await indexedDB.databases()).some(d=>d.name===name))return false;const db=await new Promise((r,j)=>{const q=indexedDB.open(name,2);q.onupgradeneeded=()=>q.result.createObjectStore("future");q.onsuccess=()=>r(q.result);q.onerror=j});db.close();try{await x.unlock(pass);return false}catch{}return (await indexedDB.databases()).some(d=>d.name===name&&d.version===2)&&!x.isUnlocked()}finally{await x.removeWorkspace(true);x.dispose()}},pass),true)});
await check("choice marker failure blocks initial save and permits scoped removal",async()=>{assert.equal(await p.evaluate(async(pass)=>{const marker="support-toolbox-cases-v1:marker-failure:choice",x=toolboxCaseStorage.createAdapter({scope:"marker-failure",storage:{getItem:()=>null,setItem(){throw Error("denied")},removeItem(){}}});try{try{await x.setup(pass,true);return false}catch{}if(x.isUnlocked()||localStorage.getItem(marker)!==null)return false;try{await x.save(toolboxCaseModel.create("Synthetic"),null);return false}catch{}await x.removeWorkspace(true);return !(await indexedDB.databases()).some(d=>d.name.endsWith(":marker-failure"))}finally{x.dispose()}},pass),true)});
await check("real transaction abort leaves previous encrypted revision intact",async()=>{assert.equal(await p.evaluate(async(pass)=>{const x=toolboxCaseStorage.createAdapter({scope:"abort"}),M=toolboxCaseModel;try{await x.setup(pass,true);const c=M.create("Synthetic");await x.save(c,null);const original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(this.name==="cases"&&this.transaction.mode==="readwrite"){this.transaction.abort();throw new DOMException("Synthetic quota failure","QuotaExceededError")}return original.apply(this,args)};try{await x.save(M.patch(c,{symptoms:"Unsaved change"}),c.revision);return false}catch{}finally{IDBObjectStore.prototype.put=original}const v=await x.load(c.id);return v.revision===c.revision&&v.symptoms===""&&(await x.list()).count===1}finally{await x.removeWorkspace(true);x.dispose()}},pass),true)});
await check("separate origin cannot unlock or discover records",async()=>{const x=await context.newPage();try{await x.goto(url.replace("127.0.0.1","localhost"));const result=await x.evaluate(async()=>{const s=toolboxCaseStorage.createAdapter({scope:"synthetic"});try{return [s.choice(),(await indexedDB.databases()).length]}finally{s.dispose()}});assert.deepEqual(result,["temporary",0])}finally{await x.close()}});

/* OT28: real same-origin storage events; deterministic pause at real WebCrypto
   method boundary for cancellation tests. All data and scopes are synthetic. */
async function prepareRV(scope){
 await p.evaluate(async({scope,pass})=>{
  window.rvLocks=0;window.rv=toolboxCaseStorage.createAdapter({scope,onLock:()=>window.rvLocks++});
  await rv.setup(pass,true);window.rvCase=toolboxCaseModel.create("OT28 synthetic retained case");await rv.save(rvCase,null);
 },{scope,pass});
}
async function lockObserved(){await p.waitForFunction(()=>window.rvLocks>0&&!rv.isUnlocked(),null,{timeout:10000})}
async function restoreAndVerify(scope){
 const marker="support-toolbox-cases-v1:"+scope+":choice";
 await q.evaluate(marker=>localStorage.setItem(marker,"active"),marker);
 assert.equal(await p.evaluate(async()=>{try{await rv.load(rvCase.id);return false}catch{return !rv.isUnlocked()}}),true);
 assert.equal(await p.evaluate(async pass=>{await rv.unlock(pass);const c=await rv.load(rvCase.id);return c.revision===rvCase.revision&&c.symptoms===rvCase.symptoms},pass),true);
}
async function cleanupRV(){
 await p.evaluate(async()=>{try{if(window.rvGate){rvGate.release();await rvGate.done;rvGate.restore();window.rvGate=null}if(window.rv){await rv.removeWorkspace(true)}}finally{window.rv?.dispose();window.rv=null}});
}
async function pauseOperation(method,kind){
 await p.evaluate(({method,kind,pass})=>{
  const proto=SubtleCrypto.prototype,original=proto[method];let release;
  const waiting=new Promise(r=>{release=r});
  window.rvGate={started:false,release,restore:()=>{proto[method]=original}};
  proto[method]=async function(...args){rvGate.started=true;await waiting;return original.apply(this,args)};
  const operation=kind==="setup"?rv.setup(pass,true):kind==="unlock"?rv.unlock(pass):rv.save(toolboxCaseModel.patch(rvCase,{symptoms:"OT28 cancelled synthetic change"}),rvCase.revision);
  rvGate.done=operation.then(()=>({accepted:true}),e=>({accepted:false,message:e.message}));
 },{method,kind,pass});
 await p.waitForFunction(()=>window.rvGate?.started===true,null,{timeout:10000});
}
async function releaseOperation(){
 const result=await p.evaluate(async()=>{rvGate.release();const v=await rvGate.done;rvGate.restore();window.rvGate=null;return v});
 assert.equal(result.accepted,false);assert.match(result.message,/cancel|lock|changed/i);
}
await check("OT28 localStorage.clear in second tab locks without deleting encrypted records",async()=>{
 const scope="rv-clear";try{await prepareRV(scope);await q.evaluate(()=>localStorage.clear());await lockObserved();
 assert.equal(await p.evaluate(async scope=>(await indexedDB.databases()).some(d=>d.name==="support-toolbox-cases-v1:"+scope),scope),true);
 await restoreAndVerify(scope);
 }finally{await cleanupRV()}
});
await check("OT28 marker removal and immediate restoration do not revive unlocked key",async()=>{
 const scope="rv-restore",marker="support-toolbox-cases-v1:"+scope+":choice";try{await prepareRV(scope);
 await q.evaluate(marker=>{localStorage.removeItem(marker);localStorage.setItem(marker,"active")},marker);
 await lockObserved();await restoreAndVerify(scope);
 }finally{await cleanupRV()}
});
await check("OT28 pending unlock cancelled by real second-tab marker removal and restoration",async()=>{
 const scope="rv-unlock",marker="support-toolbox-cases-v1:"+scope+":choice";try{await prepareRV(scope);
 await p.evaluate(()=>{rv.lock();window.rvLocks=0});await pauseOperation("deriveKey","unlock");
 await q.evaluate(marker=>{localStorage.removeItem(marker);localStorage.setItem(marker,"active")},marker);await lockObserved();await releaseOperation();
 await restoreAndVerify(scope);
 }finally{await cleanupRV()}
});
await check("OT28 pending save cancelled before write; original encrypted revision retained",async()=>{
 const scope="rv-save",marker="support-toolbox-cases-v1:"+scope+":choice";try{await prepareRV(scope);
 await pauseOperation("encrypt","save");await q.evaluate(marker=>{localStorage.removeItem(marker);localStorage.setItem(marker,"active")},marker);
 await lockObserved();await releaseOperation();await restoreAndVerify(scope);
 }finally{await cleanupRV()}
});
await check("OT28 pending setup cancelled by real cross-tab storage clear",async()=>{
 const scope="rv-setup";try{
 await q.evaluate(()=>localStorage.setItem("ot28-synthetic-marker","1"));
 await p.evaluate(scope=>{window.rvLocks=0;window.rv=toolboxCaseStorage.createAdapter({scope,onLock:()=>window.rvLocks++})},scope);
 await pauseOperation("deriveKey","setup");await q.evaluate(()=>localStorage.clear());await lockObserved();await releaseOperation();
 assert.equal(await p.evaluate(async scope=>rv.choice()==="temporary"&&!rv.isUnlocked()&&!(await indexedDB.databases()).some(d=>d.name==="support-toolbox-cases-v1:"+scope),scope),true);
 }finally{await cleanupRV()}
});
await context.close();assert.equal(n,25);console.log(n+"/25 browser checks passed");
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
