"use strict";
const candidateHeaders=require("./quality-hardening-headers.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),out=path.join(root,"browser-evidence");
const candidateVersion="1.9.9-rc.1",candidateSnapshot=fs.readFileSync(path.join(root,"sw.js"),"utf8").match(/const SNAPSHOT="([a-f0-9]{64})"/)[1];
fs.mkdirSync(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".png":"image/png",".webp":"image/webp"};
let servingRoot=root,missingAsset=null,failedAssetRequests=0,blockFurtherWorkerFetch=false,upgradeTrace=null,substituteAsset=false;
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,"http://localhost").pathname;
 if(p.startsWith("/the-support-toolbox/"))p=p.slice("/the-support-toolbox".length);
 if(p.endsWith("/"))p+="index.html";
 if(upgradeTrace&&upgradeTrace.length<150)upgradeTrace.push({path:p,source:servingRoot===root?"candidate":"baseline",blocked:!!(blockFurtherWorkerFetch&&p==="/sw.js"||missingAsset&&p===missingAsset)});
 if(blockFurtherWorkerFetch&&p==="/sw.js"){res.writeHead(503,{"Cache-Control":"no-store"}).end("Synthetic retry isolation");return}
 if(missingAsset&&p===missingAsset){failedAssetRequests++;blockFurtherWorkerFetch=true;if(substituteAsset){res.writeHead(200,{"Content-Type":"text/javascript","Cache-Control":"no-store"}).end("/* synthetic substituted asset: OT28 */");return}res.writeHead(503,{"Cache-Control":"no-store"}).end("Synthetic upgrade failure");return}
 const file=path.resolve(servingRoot,"."+p);
 if(!file.startsWith(servingRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end("Not found");return}
 res.writeHead(200,{...candidateHeaders(req.url,servingRoot),"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});fs.createReadStream(file).pipe(res);
});
const results=[];
// Poll evaluated values explicitly across the browser boundary; never rely on
// an asynchronous predicate resolving truthy in an injected polling callback.
async function until(label,read,accept,timeout=30000){
 const deadline=Date.now()+timeout;let last;
 do {last=await read();if(accept(last))return last;await new Promise(r=>setTimeout(r,100))}while(Date.now()<deadline);
 throw Error(label+": "+JSON.stringify(last));
}
async function check(name,fn){try{await fn();results.push({name,pass:true});console.log("PASS "+name)}catch(e){results.push({name,pass:false,error:String(e)});console.error("FAIL "+name+": "+e.message)}}
const recoveryResults=[];
let ot40PerformancePassed=false;
const recoveryRequired=process.env.GITHUB_REF==="refs/heads/development/v1.9.8-final-refinements"||fs.existsSync(path.join(process.env.TOOLBOX_V181_BASELINE_ROOT||"/nonexistent-ot28-baseline","sw.js"));
async function ot34Recovery(browser,origin){
 const baseline=process.env.TOOLBOX_V181_BASELINE_ROOT;
 assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"OT34 accepted archive required");
 const {createHash}=require("node:crypto");
 const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
 const versions=[{dir:baseline,version:"1.8.1-rc.1"},{dir:root,version:candidateVersion}];
 for(const v of versions){
  const sw=fs.readFileSync(path.join(v.dir,"sw.js"),"utf8");
  assert.equal(sw.match(/const VERSION="([^"]+)"/)[1],v.version);
  const assets=JSON.parse(sw.match(/const ASSETS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]);
  assert.equal(assets.length,113);assert.equal(new Set(assets).size,113);
  v.digests=Object.fromEntries(assets.map(a=>[a,digest(fs.readFileSync(path.join(v.dir,a)))]));
 }
 assert.deepEqual(Object.keys(versions[0].digests),Object.keys(versions[1].digests));
 const [old,next]=versions;
 const passphrase="OT34 fictional rehearsal passphrase only",title="OT34 fictional recovery record",firstSymptoms="OT34 fictional initial committed revision",nextSymptoms="OT34 fictional revised committed symptoms";
 for(const scope of ["/","/the-support-toolbox/"]){
  const layout=scope==="/"?"root":"subdirectory",url=origin+scope,prefix="support-toolbox::"+url+"::",foreign="OT34-unrelated-cache";
  const cacheName=v=>prefix+v.version+(v===next?"::"+candidateSnapshot:"");
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  let page,first,latest;const errors=[],requests=[],completed=[];
  context.on("page",p=>{p.on("dialog",d=>d.accept());p.on("pageerror",e=>errors.push(e.message));p.on("request",req=>{if(!req.url().startsWith(origin+"/"))requests.push(req.url())})});
  const button=name=>page.locator("#sql-root").getByRole("button",{name,exact:true});
  const label=name=>page.locator("#sql-root").getByLabel(name,{exact:true});
  const ready=async()=>{await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});assert.match(await page.locator("#offline-status").textContent(),/113\/113/)};
  const open=async()=>{await page.locator('#categories button[data-category="Service Desk"]').click();await page.locator("#open-support-case-workbench").click();await page.locator(".case-workbench").waitFor()};
  const readRecord=()=>page.evaluate(async({scope,passphrase})=>{
   const a=toolboxCaseStorage.createAdapter({scope});
   try{if(a.choice()!=="locked"||a.isUnlocked())throw Error("Unexpected adapter state");await a.unlock(passphrase);const list=await a.list();if(list.count!==1)throw Error("Unexpected record count");const record=await a.load(list.summaries[0].id);return {record,count:list.count,bytes:list.bytes}}finally{a.dispose()}
  },{scope,passphrase});
  const rawCheck=async expected=>{
   const state=await page.evaluate(async({scope,passphrase,title,firstSymptoms,nextSymptoms})=>{
    const name="support-toolbox-cases-v1:"+scope,db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onupgradeneeded=()=>{q.transaction.abort();reject(Error("Missing existing database"))};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
    try{const t=db.transaction(["meta","cases"]),get=s=>new Promise((resolve,reject)=>{const q=t.objectStore(s).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});const [m,c]=await Promise.all([get("meta"),get("cases")]);const text=JSON.stringify([m,c,Object.entries(localStorage),Object.entries(sessionStorage)]);return {count:c.length,id:c[0]?.id,revision:c[0]?.revision,fields:Object.keys(c[0]||{}).sort(),iv:c[0]?.iv.length,encrypted:c[0]?.cipher instanceof Uint8Array,metaCount:m[0]?.count,choice:localStorage.getItem(name+":choice"),plaintext:[passphrase,title,firstSymptoms,nextSymptoms].some(x=>text.includes(x))}}finally{db.close()}
   },{scope,passphrase,title,firstSymptoms,nextSymptoms});
   assert.deepEqual(state,{count:1,id:expected.id,revision:expected.revision,fields:["cipher","id","iv","revision","size","version"],iv:12,encrypted:true,metaCount:1,choice:"active",plaintext:false});
  };
  const prefs=async()=>{assert.equal(await page.locator("html").getAttribute("data-theme"),"light");assert.deepEqual(await page.evaluate(()=>[localStorage.getItem("support-toolbox-offline-enabled"),localStorage.getItem("support-toolbox-offline-disabled")]),["1",null]);await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),true);await page.keyboard.press("Escape")};
  const cacheVerify=async v=>{
   const state=await page.evaluate(async({key,prefix,foreign,digests,base})=>{
    const names=await caches.keys();if(!names.includes(key))throw Error("Expected snapshot missing");const c=await caches.open(key),keys=await c.keys(),bad=[];
    for(const [asset,expected] of Object.entries(digests)){const response=await c.match(new URL(asset,base).href);if(!response){bad.push(asset+":missing");continue}const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await response.arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==expected)bad.push(asset+":digest")}
    return {scoped:names.filter(n=>n.startsWith(prefix)),foreign:names.includes(foreign),size:keys.length,bad};
   },{key:cacheName(v),prefix,foreign,digests:v.digests,base:url});
   assert.deepEqual(state,{scoped:[cacheName(v)],foreign:true,size:113,bad:[]});
   assert.ok((await page.locator("footer").textContent()).includes("v"+v.version));
  };
  const lock=async()=>{await button("Lock workspace").click();await button("Unlock saved cases").waitFor();assert.equal(await page.getByText("Active case: "+title,{exact:true}).count(),0);assert.equal(await page.getByText(title,{exact:true}).count(),0)};
  const reopen=async(expected,wrong=false)=>{
   await open();await button("Unlock saved cases").waitFor();assert.equal(await page.getByText(title,{exact:true}).count(),0);assert.equal(await page.getByText("Active case: "+title,{exact:true}).count(),0);
   if(wrong){await label("Workspace passphrase").fill("OT34 deliberately incorrect passphrase");await button("Unlock saved cases").click();await page.waitForFunction(()=>document.querySelector(".case-workbench")?.getAttribute("aria-busy")==="false");assert.equal(await button("Unlock saved cases").isVisible(),true);assert.equal(await page.getByText(title,{exact:true}).count(),0)}
   await label("Workspace passphrase").fill(passphrase);await button("Unlock saved cases").click();await page.getByText(title,{exact:true}).waitFor();await button("Open case").click();assert.equal(await label("Case title").inputValue(),expected.title);assert.equal(await label("Reported symptoms").inputValue(),expected.symptoms);assert.deepEqual((await readRecord()).record,expected);await rawCheck(expected);
  };
  const transition=async(from,to)=>{
   await lock();const other=await context.newPage();await other.goto(url,{waitUntil:"load"});await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});
   assert.ok((await other.locator("footer").textContent()).includes("v"+from.version));
   servingRoot=to.dir;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
   await until(layout+" OT34 waiting "+to.version,()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting),x=>x===true,30000);
   assert.ok((await page.locator("footer").textContent()).includes("v"+from.version));assert.ok((await other.locator("footer").textContent()).includes("v"+from.version));
   const waiting=await page.evaluate(async({a,b})=>{const names=await caches.keys();return {both:names.includes(a)&&names.includes(b),oldSize:names.includes(a)?(await (await caches.open(a)).keys()).length:0,newSize:names.includes(b)?(await (await caches.open(b)).keys()).length:0}},{a:cacheName(from),b:cacheName(to)});
   assert.deepEqual(waiting,{both:true,oldSize:113,newSize:113});
   await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting));await other.close();
   const activated=await until(layout+" OT34 normal activation "+to.version,async()=>{
    for(const w of context.serviceWorkers()){try{const v=await w.evaluate(async({from,to,version})=>{const s=await status(),names=await caches.keys();return self.registration.active?.state==="activated"&&!self.registration.waiting&&s.version===version&&s.complete&&s.cached===113&&s.total===113&&!names.includes(from)&&names.includes(to)},{from:cacheName(from),to:cacheName(to),version:to.version});if(v)return true}catch{}}
    return false;
   },x=>x===true,30000);assert.equal(activated,true);
   page=await context.newPage();await page.goto(url,{waitUntil:"load"});await ready();await cacheVerify(to);await prefs();
  };
  const group=async(name,fn)=>{
   try{await fn();completed.push(name);recoveryResults.push({layout,name,pass:true});console.log("OT34 RECOVERY PASS "+layout+" "+name)}
   catch(e){recoveryResults.push({layout,name,pass:false,error:String(e)});console.error("OT34 RECOVERY FAIL "+layout+" "+name+": "+e.message);throw e}
  };
  try{
   await group("01 baseline consent and exact cache",async()=>{
    servingRoot=baseline;page=await context.newPage();await page.goto(url,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");assert.equal(await page.evaluate(async()=>(await indexedDB.databases()).length),0);assert.equal(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())),false);
    await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),false);await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});await ready();await page.locator("#theme").click();await page.evaluate(async name=>{const c=await caches.open(name);await c.put(new URL("ot34-unrelated",location.origin).href,new Response("synthetic unrelated sentinel"))},foreign);await cacheVerify(old);await prefs();
   });
   await group("02 explicit encrypted save and native envelope",async()=>{
    await open();await label("New case title").fill(title);await button("Create case").click();await label("Reported symptoms").fill(firstSymptoms);await button("Apply case changes").click();assert.equal(await page.evaluate(async()=>(await indexedDB.databases()).length),0);
    await label("I choose optional encrypted case storage on this authorised device").check();await label("Create a unique workspace passphrase (16–256 characters)").fill(passphrase);await label("Confirm workspace passphrase").fill(passphrase);await button("Enable encrypted workspace").click();await page.getByText("0 / 50 saved cases",{exact:false}).waitFor();await button("Save current case to encrypted workspace").click();await page.getByText("1 / 50 saved cases",{exact:false}).waitFor();
    first=(await readRecord()).record;assert.equal(first.title,title);assert.equal(first.symptoms,firstSymptoms);assert.ok(first.revision>=2);await rawCheck(first);
   });
   await group("03 normal upgrade and committed record preservation",async()=>{await transition(old,next);await reopen(first,true)});
   await group("04 commit a new revision on final candidate",async()=>{await label("Reported symptoms").fill(nextSymptoms);await button("Apply case changes").click();await page.locator(".case-workbench").getByText("Encrypted local workspace — unlocked · saved",{exact:true}).waitFor();latest=(await readRecord()).record;assert.equal(latest.id,first.id);assert.equal(latest.revision,first.revision+1);assert.equal(latest.symptoms,nextSymptoms);assert.equal(latest.title,title);await rawCheck(latest)});
   await group("05 normal downgrade and latest revision preservation",async()=>{await transition(next,old);await reopen(latest,true)});
   await group("06 normal forward recovery and latest revision preservation",async()=>{await transition(old,next);await reopen(latest,true)});
   await group("07 offline reopen remains locked then authenticates exact case",async()=>{await lock();await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),null,{timeout:20000});await cacheVerify(next);await reopen(latest,true);await lock();await context.setOffline(false)});
   await group("08 scoped cache removal preserves encrypted record and other cache",async()=>{
    await page.locator("#settings").click();await page.locator("#offline-remove").click();await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled",null,{timeout:20000});
    const removed=await page.evaluate(async({prefix,foreign})=>({scoped:(await caches.keys()).filter(n=>n.startsWith(prefix)),unrelated:await (await (await caches.open(foreign)).match(new URL("ot34-unrelated",location.origin).href))?.text(),reg:!!(await navigator.serviceWorker.getRegistration()),enabled:localStorage.getItem("support-toolbox-offline-enabled"),disabled:localStorage.getItem("support-toolbox-offline-disabled")}),{prefix,foreign});
    assert.deepEqual(removed,{scoped:[],unrelated:"synthetic unrelated sentinel",reg:false,enabled:null,disabled:"1"});
    await page.close();page=await context.newPage();await page.goto(url,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),true);await page.keyboard.press("Escape");await reopen(latest,true);await lock();assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
   });
   console.log("OT34 RECOVERY SUMMARY "+layout+" "+JSON.stringify({groups:completed.length,firstRevision:first.revision,latestRevision:latest.revision,exactCachedAssetsPerSnapshot:113}));
  }catch(e){console.error("OT34 RECOVERY STOP "+layout+": "+e.message)}
  finally{await context.close();servingRoot=root;missingAsset=null;substituteAsset=false;blockFurtherWorkerFetch=false;upgradeTrace=null}
 }
}
async function main(){
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 for(const [label,width,height] of [["desktop",1440,1000],["tablet",900,1024],["mobile",390,844],["narrow",320,800]]){
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block"}),page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.goto(origin+"/",{waitUntil:"load"});
   for(const theme of ["dark","light"]){
    if(theme==="light")await page.locator("#theme").click();
    await check(label+" "+theme+" layout, mascot, cards and containment",async()=>{
     const state=await page.evaluate(()=>{const im=document.querySelector(".workstation-art"),search=document.querySelector("#search"),copy=document.querySelector(".workstation-copy"),card=document.querySelector("#home-category-grid button"),r=x=>x.getBoundingClientRect(),over=document.documentElement.scrollWidth>innerWidth+1;return {theme:document.documentElement.dataset.theme,img:im.complete&&im.naturalWidth===903&&im.naturalHeight===348,over,search:r(search).width>0,copy:r(copy).width>0,card:r(card).width>0,cards:document.querySelectorAll("#home-category-grid button").length,order:innerWidth>1050?r(im).left>=r(copy).right-1:r(im).bottom<=r(search).top+1}});
     assert.equal(state.theme,theme);assert.equal(state.img,true);assert.equal(state.over,false);assert.ok(state.search&&state.copy&&state.card&&state.order,JSON.stringify(state));assert.equal(state.cards,10);
     assert.equal(await page.locator("#home-tool-count").textContent(),"201");
     assert.equal(await page.locator("#home-category-count").textContent(),"10");
     await page.screenshot({path:path.join(out,label+"-"+theme+".png"),fullPage:true,animations:"disabled"});
    });
   }
   await check(label+" search, clear and keyboard focus",async()=>{
    await page.keyboard.press("Control+k");assert.equal(await page.evaluate(()=>document.activeElement.id),"search");
    await page.locator("#search").fill("timestamp converter");assert.equal(await page.locator("#tools article").count(),1);assert.equal(await page.locator("#home-intro").isVisible(),false);
    await page.locator("#clear").click();assert.ok(await page.locator(".workstation-art").isVisible());assert.equal(await page.evaluate(()=>document.activeElement.id),"search");
   });
   await check(label+" no uncaught page errors",()=>assert.deepEqual(errors,[]));
   if(width<=700)await check(label+" compact navigation opens and closes with keyboard",async()=>{const toggle=page.locator("#mobile-nav-toggle");assert.ok(await toggle.isVisible());assert.equal(await page.locator("#categories").isVisible(),false);await toggle.focus();await page.keyboard.press("Enter");assert.equal(await toggle.getAttribute("aria-expanded"),"true");assert.ok(await page.locator("#categories").isVisible());await page.keyboard.press("Space");assert.equal(await toggle.getAttribute("aria-expanded"),"false");assert.equal(await page.locator("#categories").isVisible(),false);});
  }finally{await context.close()}
 }
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory",context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],external=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith(origin+"/"))external.push(r.url())});page.on("dialog",d=>d.accept());
  try{
   await page.goto(origin+scope,{waitUntil:"load"});
   await check(label+" fresh cache and controlled reload",async()=>{
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    assert.equal(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())),false);
    assert.equal(await page.evaluate(async()=>(await caches.keys()).length),0);
    await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),false);
    await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
   });
   await check(label+" category cards match registry and open correct directory",async()=>{
    const groups=await page.evaluate(()=>[...new Set(window.toolboxRegistry.map(t=>t.category))].map(name=>({name,count:window.toolboxRegistry.filter(t=>t.category===name&&t.status==="Available").length})));
    for(const group of groups){
     const card=page.locator("#home-category-grid button").filter({has:page.locator("span",{hasText:group.name})});
     assert.equal(await card.count(),1);assert.equal(await card.locator("small").textContent(),group.count+" tools");
     await card.click();assert.equal(await page.locator("#directory-title").textContent(),group.name);assert.equal(await page.locator("#tools article").count(),group.count);
     await page.locator('#categories button[data-category="Home"]').click();
    }
   });
   await check(label+" five homepage shortcuts and native dialogs",async()=>{
    await page.locator("#home-action-quick").click();assert.ok(await page.locator("#quick-dialog").isVisible());await page.keyboard.press("Escape");
    await page.locator("#home-action-help").click();assert.ok(await page.locator("#help-dialog").isVisible());await page.keyboard.press("Escape");
    for(const [id,name] of [["all","All tools"],["favourites","Favourites"],["recent","Recent tools"]]){
     await page.locator("#home-action-"+id).click();assert.equal(await page.locator("#directory-title").textContent(),name);await page.locator('#categories button[data-category="Home"]').click();
    }
   });
   if(label==="root"){
    await page.locator("#home-action-all").click();
    const tools=await page.evaluate(()=>window.toolboxRegistry.filter(t=>t.status==="Available"&&!t.logMode&&!t.windowsMode&&!t.apiMode&&!t.caseMode).map(({id,name,dataInvestigationMode})=>({id,name,dataInvestigationMode})));
    assert.equal(tools.length,128);
    for(const t of tools){
     await check("real browser mount/reset/back: "+t.name,async()=>{
      await page.locator("#open-"+t.id).click();assert.ok(await page.locator("#preview").isVisible());assert.equal(await page.locator("#preview-title").textContent(),t.name);
      const panel=page.locator("#sql-root");if(t.dataInvestigationMode)await panel.getByText("Local data worker ready.",{exact:true}).waitFor();const reset=panel.getByRole("button",{name:t.dataInvestigationMode?"Reset investigation":"Reset",exact:true});assert.equal(await reset.count(),1);await reset.click();if(t.dataInvestigationMode)await panel.getByText("Local data worker ready.",{exact:true}).waitFor();await page.locator("#back").click();assert.equal(await page.locator("#tools article").count(),201);
     });
     if(await page.locator("#preview").isVisible())await page.locator("#back").click();
    }
    await page.locator('#categories button[data-category="Home"]').click();
   }
   await check(label+" offline structured SQL simulator warning and transfer",async()=>{
    await context.setOffline(true);
    try{
     await page.locator("#search").fill("SQL Query Simulator");await page.locator("#open-sql-query-simulator").click();
     const panel=page.locator("#sql-root");assert.ok(await panel.getByRole("region",{name:"Simulation limitations"}).first().isVisible());await panel.getByRole("button",{name:"Simulate query",exact:true}).click();
     const r=JSON.parse(await panel.getByLabel("Simulation report (includes warnings)",{exact:true}).inputValue());assert.equal(r.synthetic,true);assert.match(r.warning,/No SQL is executed/);assert.deepEqual(r.rows,[[4,"Synthetic Delta",null]]);
     await page.locator("#back").click();await page.locator("#search").fill("Advanced SQL Query Builder");await page.locator("#open-sql-advanced-query-builder").click();
     await panel.getByLabel("Table or schema.table",{exact:true}).fill("Customers");await panel.getByLabel("Columns (comma separated)",{exact:true}).fill("ID,Name");
     // Existing page-level dialog handler accepts the explicit transfer confirmation.
     await panel.getByRole("button",{name:"Send structured query to simulator",exact:true}).click();
     assert.equal(await page.locator("#preview-title").textContent(),"SQL Query Simulator");assert.equal(await panel.getByLabel("Simulation report (includes warnings)",{exact:true}).isVisible(),false);
     await panel.getByRole("button",{name:"Simulate query",exact:true}).click();assert.equal(JSON.parse(await panel.getByLabel("Simulation report (includes warnings)",{exact:true}).inputValue()).rows.length,4);
     await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();assert.equal(await page.locator("#home-intro").isVisible(),true);
    }finally{await context.setOffline(false)}
   });
   await check(label+" offline log worker and shared session",async()=>{
    const count=external.length;
    await context.setOffline(true);
    try{
     await page.locator("#search").fill("Advanced Log Explorer");await page.locator("#open-advanced-log-explorer").click();
     const panel=page.locator("#sql-root"),field=n=>panel.getByLabel(n,{exact:true}),button=n=>panel.getByRole("button",{name:n,exact:true}),wait=()=>panel.getByText("Completed. Review coverage, limits and evidence before relying on results.",{exact:true}).waitFor();
     await panel.getByText("Local worker ready.",{exact:true}).waitFor();
     await field("Paste log text").fill("2026-12-04T10:00:00Z ERROR synthetic");await button("Import source").click();await wait();
     await field("Log analysis mode").selectOption("errors");await button("Process").click();await wait();
     assert.equal(JSON.parse(await field("Result details (review before use)").inputValue()).faultCount,1);
     assert.equal(external.length,count);await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    }finally{await context.setOffline(false)}
   });
   await check(label+" offline connectivity evidence import, aggregate privacy and reset",async()=>{
    const count=external.length;
    await context.setOffline(true);
    try{
     await page.locator("#search").fill("website connectivity workbench");
     await page.locator("#open-website-connectivity-workbench").click();
     const panel=page.locator("#sql-root"),select=panel.locator("select"),files=panel.locator('input[type="file"]'),time=panel.locator('input[type="number"]'),output=panel.locator("#connectivity-report");
     await select.nth(0).selectOption("Loads slowly");await select.nth(1).selectOption("Loads normally");await time.nth(0).fill("12.5");
     const har=JSON.stringify({log:{entries:[{request:{url:"https://secret.example/private?token=abc",headers:[{name:"Authorization",value:"SECRET"}]},response:{status:0},time:120,_error:"net::ERR_CONNECTION_TIMED_OUT"}]}});
     await files.nth(0).setInputFiles({name:"synthetic.har",mimeType:"application/json",buffer:Buffer.from(har)});
     await panel.getByText("Capture imported: 1 entries.",{exact:false}).waitFor();
     await panel.locator("#connectivity-target").fill("PRIVATE TARGET");await panel.locator("#connectivity-notes").fill("PRIVATE NOTES");await panel.locator("#connectivity-provider-0").fill("PRIVATE PROVIDER");await panel.locator("#connectivity-windows-0").fill("ComputerName : PRIVATE WINDOWS\nRemotePort : 443\nTcpTestSucceeded : True\nPingSucceeded : False");await panel.locator("#connectivity-comparable").check();
     const raw=await output.inputValue(),result=JSON.parse(raw);assert.equal(result.comparison.confirmedComparable,true);assert.ok(!raw.includes("PRIVATE TARGET")&&!raw.includes("PRIVATE NOTES")&&!raw.includes("PRIVATE PROVIDER"));assert.ok(await panel.locator("meter").count()>0);
     assert.equal(result.roles[0].windows.tcpTestSucceeded,true);assert.equal(result.roles[0].windows.pingSucceeded,false);assert.ok(!raw.includes("PRIVATE WINDOWS"));assert.equal(result.roles[0].observedSeconds,12.5);assert.equal(result.roles[0].har.counts.timeouts,1);assert.equal(result.roles[1].outcome,"Loads normally");
     assert.ok(!raw.includes("secret.example")&&!raw.includes("SECRET")&&!raw.includes("token=abc"));
     await panel.getByRole("button",{name:"Reset",exact:true}).click();
     assert.ok(JSON.parse(await output.inputValue()).roles.every(r=>r.har===null&&r.outcome==="Not checked"&&r.observedSeconds===null));
     assert.equal(await panel.locator("#connectivity-windows-0").inputValue(),"");assert.equal(await panel.locator("#connectivity-target").inputValue(),"");assert.equal(await panel.locator("#connectivity-notes").inputValue(),"");assert.equal(await panel.locator("#connectivity-comparable").isChecked(),false);
     await panel.getByRole("button",{name:"Load synthetic example"}).click();assert.equal(JSON.parse(await output.inputValue()).containsSyntheticExample,true);await panel.getByRole("button",{name:"Reset",exact:true}).click();
     await page.locator("#back").click();await page.locator("#clear").click();assert.equal(external.length,count);
    }finally{await context.setOffline(false)}
   });
   await check(label+" local DNS and domain example workflows offline",async()=>{
    const before=external.length;await context.setOffline(true);
    try{
     for(const id of ["dns-resolver-comparison","email-dns-inspector","dns-delegation-inspector","domain-registration-evidence-inspector"]){
      await page.locator("#search").fill(await page.evaluate(id=>window.toolboxRegistry.find(t=>t.id===id).name,id));
      await page.locator("#open-"+id).click();const panel=page.locator("#sql-root");
      await panel.getByRole("button",{name:"Load synthetic example"}).click();await panel.getByRole("button",{name:"Process",exact:true}).click();
      const output=panel.locator("textarea").nth(1);await page.waitForFunction(()=>document.querySelectorAll("#sql-root textarea")[1]?.value.length>0);
      const result=JSON.parse(await output.inputValue());assert.ok(result.source);assert.ok(result.limitations.length);
      if(id==="dns-resolver-comparison"){
       await panel.locator("textarea").nth(0).fill("Question: example.test IN A\nServer: resolver.test\nAddress: 192.0.2.53\nName: example.test\nAddress: 192.0.2.1\n=== RESOLVER B ===\nQuestion: example.test IN A\nName Type TTL Section IPAddress\n---- ---- --- ------- ---------\nexample.test A 60 Answer 192.0.2.1");
       await panel.getByRole("button",{name:"Process",exact:true}).click();const native=JSON.parse(await output.inputValue());assert.equal(native.comparison.matchingSupportedRecords,1);assert.equal(native.comparison.sameReportedStatus,null);assert.ok(!(await output.inputValue()).includes("192.0.2.53"));
      }
      await panel.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await output.inputValue(),"");await page.locator("#back").click();
     }
     await page.locator("#clear").click();assert.equal(external.length,before);
    }finally{await context.setOffline(false)}
   });
   await check(label+" advanced networking examples offline",async()=>{
    const before=external.length;await context.setOffline(true);
    try{
     for(const id of ["ipv6-subnet-calculator","mtu-and-mss-calculator","http-cache-evidence-inspector","tls-certificate-evidence-inspector","network-latency-comparison"]) {
      await page.locator("#search").fill(await page.evaluate(id=>window.toolboxRegistry.find(t=>t.id===id).name,id));
      await page.locator("#open-"+id).click();const panel=page.locator("#sql-root");
      await panel.getByRole("button",{name:"Load synthetic example"}).click();await panel.getByRole("button",{name:"Process",exact:true}).click();
      const output=panel.locator("textarea").nth(1);await page.waitForFunction(()=>document.querySelectorAll("#sql-root textarea")[1]?.value.length>0);
      const result=JSON.parse(await output.inputValue());assert.ok(result.source);assert.ok(result.limitations.length);
      await panel.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await output.inputValue(),"");await page.locator("#back").click();
     }
     await page.locator("#clear").click();assert.equal(external.length,before);
    }finally{await context.setOffline(false)}
   });
   await check(label+" local timeline and packet evidence workflows offline",async()=>{
    const before=external.length;await context.setOffline(true);
    try{
     await page.locator("#search").fill("har timeline workbench");await page.locator("#open-har-timeline-workbench").click();const panel=page.locator("#sql-root");
     await panel.getByRole("button",{name:"Load synthetic example"}).click();assert.equal(await panel.locator(".har-waterfall-row").count(),9);
     await panel.locator("#har-comparable").check();let result=JSON.parse(await panel.locator("#har-timeline-report").inputValue());assert.equal(result.containsSyntheticExample,true);assert.equal(result.confirmedComparable,true);assert.ok(!JSON.stringify(result).includes("example.test"));
     await panel.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await panel.locator(".har-waterfall-row").count(),0);
     const raw=JSON.stringify({log:{entries:[{startedDateTime:"2026-01-01T00:00:00Z",time:10,request:{url:"https://secret.example/token"},response:{status:200},timings:{send:1,wait:8,receive:1}}]}});
     await panel.locator('input[type=file]').nth(0).setInputFiles({name:"synthetic.har",mimeType:"application/json",buffer:Buffer.from(raw)});await panel.getByText("Capture imported: 1 entries.",{exact:true}).waitFor();assert.equal(await panel.locator(".har-waterfall-row").count(),1);assert.ok(!(await panel.locator("#har-timeline-report").inputValue()).includes("secret.example"));
     await panel.getByRole("button",{name:"Reset",exact:true}).click();await page.locator("#back").click();
     await page.locator("#search").fill("packet export evidence inspector");await page.locator("#open-packet-export-evidence-inspector").click();await panel.getByRole("button",{name:"Load synthetic example"}).click();await panel.getByRole("button",{name:"Process",exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll("#sql-root textarea")[1]?.value.length>0);result=JSON.parse(await panel.locator("textarea").nth(1).inputValue());assert.equal(result.counts.tcpRows,4);assert.equal(result.counts.suspectedRetransmissionRows,1);await panel.getByRole("button",{name:"Reset",exact:true}).click();await page.locator("#back").click();await page.locator("#clear").click();assert.equal(external.length,before);
    }finally{await context.setOffline(false)}
   });
   await check(label+" external directory offline and link isolation",async()=>{
    const before=external.length;await context.setOffline(true);
    try{
     await page.locator("#search").fill("external diagnostic tools directory");await page.locator("#open-external-diagnostic-tools-directory").click();const panel=page.locator("#sql-root");
     assert.equal(await panel.locator(".external-diagnostic-entry").count(),13);
     await panel.locator("#external-diagnostic-category").selectOption("Browser evidence");assert.equal(await panel.locator(".external-diagnostic-entry").count(),2);
     await panel.locator(".external-diagnostic-entry summary").first().click();
     const links=await panel.locator("a").evaluateAll(a=>a.map(x=>({href:x.href,target:x.target,rel:x.rel,referrerPolicy:x.referrerPolicy})));
     assert.ok(links.every(x=>x.href.startsWith("https://")&&x.target==="_blank"&&x.rel==="noopener noreferrer"&&x.referrerPolicy==="no-referrer"));
     await panel.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await panel.locator(".external-diagnostic-entry").count(),13);
     await page.locator("#back").click();await page.locator("#clear").click();assert.equal(external.length,before);
    }finally{await context.setOffline(false)}
   });
   await check(label+" investigation manager offline transfer, review and snapshot restore",async()=>{
    const before=external.length;await context.setOffline(true);
    try{
     await page.locator("#search").fill("website connectivity workbench");await page.locator("#open-website-connectivity-workbench").click();const panel=page.locator("#sql-root");
     await panel.getByRole("button",{name:"Load synthetic example"}).click();
     await page.locator("#connected-panel").getByRole("button",{name:"Send output to…"}).click();
     await page.waitForFunction(()=>document.querySelector("#investigation-input")?.value.length>0);
     assert.equal(await panel.locator("#investigation-output").inputValue(),"");
     await panel.getByRole("button",{name:"Add imported evidence"}).click();await panel.locator("#investigation-target").fill("PRIVATE CASE");
     await panel.locator("#investigation-notes").fill("PRIVATE NOTES");await panel.getByRole("button",{name:"Add manual observation"}).click();
     await panel.locator("#investigation-refs").fill("1,2");await panel.getByRole("button",{name:"Update hypothesis"}).click();
     const snapshot=await panel.locator("#investigation-output").inputValue();const data=JSON.parse(snapshot);assert.equal(data.evidence.length,2);assert.equal(data.evidence[0].synthetic,true);assert.deepEqual(data.hypotheses[0].evidenceNumbers,[1,2]);assert.ok(!snapshot.includes("PRIVATE"));
     assert.equal(await panel.locator("#investigation-reviewed").isChecked(),false);await panel.locator("#investigation-reviewed").check();
     await panel.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await panel.locator("#investigation-output").inputValue(),"");assert.equal(await panel.locator("#investigation-target").inputValue(),"");
     await panel.locator("#investigation-input").fill(snapshot);await panel.getByRole("button",{name:"Restore snapshot"}).click();assert.deepEqual(JSON.parse(await panel.locator("#investigation-output").inputValue()),data);
     await panel.locator("#investigation-input").fill(JSON.stringify({source:"Manually supplied TLS certificate evidence",nameObservation:"Matching DNS SAN shown",secondsUntilStatedExpiry:-60,subject:"PRIVATE TLS"}));await panel.getByRole("button",{name:"Add imported evidence"}).click();assert.equal(JSON.parse(await panel.locator("#investigation-output").inputValue()).evidence.length,3);const handover=await panel.locator("#investigation-handover").inputValue();assert.ok(handover.includes("TLS certificate evidence")&&!handover.includes("PRIVATE TLS"));assert.ok(handover.length<=50000);assert.equal(await panel.locator("#investigation-reviewed").isChecked(),false);
     await panel.locator("#investigation-reviewed").check();await page.locator("#connected-panel").getByRole("button",{name:"Send output to…"}).click();
     await page.waitForFunction(()=>document.querySelector("#preview-title").textContent==="Escalation and Handover Builder");
     await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();assert.equal(await page.locator("#home-action-all").isVisible(),true);assert.equal(external.length,before);
    }finally{await context.setOffline(false)}
   });
   await check(label+" favourites, history, theme and offline reload",async()=>{
    await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();
    await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();
    await page.locator('#categories button[data-category="Home"]').click();await page.locator("#theme").click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});
    assert.equal(await page.locator("html").getAttribute("data-theme"),"light");assert.ok(await page.locator(".workstation-art").evaluate(im=>im.complete&&im.naturalWidth===903));
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());
    await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());
    await page.locator("#open-timestamp-converter").click();assert.ok(await page.locator("#sql-root").getByRole("button",{name:"Calculate",exact:true}).isVisible());
    await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();await page.screenshot({path:path.join(out,label+"-offline.png"),fullPage:true});await context.setOffline(false);
   });
   await check(label+" legal and About pages offline, theme and workbench preservation",async()=>{
    const source=page.locator("#search");await source.fill("timestamp converter");
    await context.setOffline(true);
    for(const [href,title] of [["about/","About The Support Toolbox"],["legal/","Terms, privacy & legal notices"]]){
     const pop=context.waitForEvent("page");await page.locator('footer a[href="'+href+'"]').click();const info=await pop;
     try{await info.waitForLoadState("load");assert.equal(await info.locator("h1").textContent(),title);assert.equal(await info.locator("html").getAttribute("data-theme"),"light");assert.ok(await info.locator(".brand-heading img").evaluate(im=>im.complete&&im.naturalWidth>0));assert.match(await info.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.equal(await info.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);}finally{await info.close()}
    }
    assert.equal(await source.inputValue(),"timestamp converter");await context.setOffline(false);await page.locator("#clear").click();
   });
   await check(label+" device storage objection and history withdrawal",async()=>{
    await page.locator("#settings").click();await page.locator("#history-enabled").uncheck();await page.locator("#remember-preferences").uncheck();
    assert.equal(await page.evaluate(()=>localStorage.getItem("toolbox-workbench-v1")),null);assert.equal(await page.evaluate(()=>localStorage.getItem("toolbox-theme")),null);
    await page.keyboard.press("Escape");await page.locator("#theme").click();assert.equal(await page.evaluate(()=>localStorage.getItem("toolbox-theme")),null);
    await page.locator("#settings").click();await page.locator("#remember-preferences").check();await page.keyboard.press("Escape");
    assert.ok(await page.evaluate(()=>localStorage.getItem("toolbox-workbench-v1")));
   });
   await check(label+" cross-tab history withdrawal prevents further recording",async()=>{
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.keyboard.press("Escape");
    const other=await context.newPage();
    try{await other.goto(origin+scope,{waitUntil:"load"});await other.locator("#settings").click();assert.equal(await other.locator("#history-enabled").isChecked(),true);await other.locator("#history-enabled").uncheck();await other.keyboard.press("Escape");
     await page.locator("#home-action-all").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("toolbox-workbench-v1")).historyEnabled),false);
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("toolbox-workbench-v1")).recent.length),0);
    }finally{await other.close()}
   });
   await check(label+" security disclosure, no third-party requests or uncaught errors",async()=>{assert.match(await page.locator("#security-preview-notice").textContent(),/not an independently security-audited application/);assert.deepEqual(external,[]);assert.deepEqual(errors,[])});
  }finally{await context.close()}
 }

 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" actual upgrade from published v1.1.0-rc.1, waiting activation and retained preferences",async()=>{
   const baseline=process.env.TOOLBOX_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Baseline required");
   servingRoot=baseline;
   const context=await browser.newContext({viewport:{width:1440,height:1000}});
   try{
    let page=await context.newPage();
    await page.goto(origin+scope,{waitUntil:"load"});
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/36\/36/);
    await page.locator("#theme").click();
    await page.locator('#categories button[data-category="All tools"]').click();
    await page.locator("#fav-timestamp-converter").click();
    await page.locator('#categories button[data-category="Home"]').click();
    servingRoot=root;
    await page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update()});
    await until(label+" historical upgrade waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.1\.0-rc\.1/);
    assert.equal(await page.locator(".workstation-art").count(),1);
    const prefix="support-toolbox::"+origin+scope+"::";
    const oldCache=prefix+"1.1.0-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    const installed=await page.evaluate(async ({oldCache,newCache,scopeURL})=>{
     const names=await caches.keys();
     const html=await caches.match(new URL("index.html",scopeURL).href,{cacheName:newCache});
     return {old:names.includes(oldCache),next:names.includes(newCache),html:html&&await html.text()};
    },{oldCache,newCache,scopeURL:origin+scope});
    assert.ok(installed.old&&installed.next);assert.match(installed.html,/Final Assurance Candidate v1\.9\.9-rc\.1/);
    await page.close();
    // Wait for normal activation with NO controlled pages. Opening another page
    // during the transition can attach it to the previous worker.
    let activated=false,last=[];
    const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){
     last=[];
     for(const worker of context.serviceWorkers()){
      try{
       const state=await worker.evaluate(async ({oldCache,newCache})=>({active:self.registration.active?.state,waiting:!!self.registration.waiting,names:await caches.keys()}),{oldCache,newCache});
       last.push(state);
       if(state.active==="activated"&&!state.waiting&&!state.names.includes(oldCache)&&state.names.includes(newCache))activated=true;
      }catch(e){last.push(String(e))}
     }
     if(!activated)await new Promise(resolve=>setTimeout(resolve,100));
    }
    assert.ok(activated,"Normal activation not confirmed with all pages closed: "+JSON.stringify(last));
    page=await context.newPage();
    await page.goto(origin+scope,{waitUntil:"load"});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),false);await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);
    assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());
    await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});
    assert.ok(await page.locator(".workstation-art").evaluate(im=>im.complete&&im.naturalWidth===903));
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});
   }finally{servingRoot=root;await context.close()}
  });
 }

 // Preserve the historical upgrade coverage above. Test the accepted opt-in baseline separately.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.4.0-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_CURRENT_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/69\/69/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.4.0-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===69&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:69,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.4\.0-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.4\.0-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.4\.0-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.4\.0-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
 // Test immediate accepted v1.5 baseline as well.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.5.0-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_V15_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/79\/79/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.5.0-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===79&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:79,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.5\.0-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.5\.0-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.5\.0-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.5\.0-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
 // Test immediate accepted v1.6 baseline as well.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.6.0-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_V16_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/91\/91/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.6.0-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===91&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:91,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.6\.0-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.6\.0-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.6\.0-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.6\.0-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
 // Test immediate accepted v1.7 baseline as well.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.7.0-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_V17_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/105\/105/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.7.0-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===105&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:105,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.0-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.7\.0-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.0-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.7\.0-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
 // Test immediate accepted v1.7.1 baseline as well.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.7.1-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_V171_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/106\/106/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.7.1-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===106&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:106,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.1-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.7\.1-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.1-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.7\.1-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
// Test immediate accepted v1.7.2 baseline as well.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.7.2-rc.1 failed update preserves complete opted-in cache; successful retry retains consent",async()=>{
   const baseline=process.env.TOOLBOX_V172_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/106\/106/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.7.2-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="INVALID_RESPONSE"&&f.asset==="assets/js/theme.js")&&v.indicator==="Offline update failed");
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    assert.match(await page.locator("#offline-status").textContent(),/Unexpected HTTP response.*assets\/js\/theme\.js/);
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===106&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:106,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.2-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.7\.2-rc\.1/);
    servingRoot=baseline;missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.7\.2-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.7\.2-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }
 if(process.env.GITHUB_REF==="refs/heads/development/v1.9.8-final-refinements"||fs.existsSync(path.join(process.env.TOOLBOX_V181_BASELINE_ROOT||"/nonexistent-ot28-baseline","sw.js"))){
// OT28: immediate production-to-candidate update with valid-MIME substitution.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory";
  await check(label+" accepted v1.8.1-rc.1 valid-MIME substituted asset refused; immediate upgrade retry preserves consent",async()=>{
   const baseline=process.env.TOOLBOX_V181_BASELINE_ROOT;assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Current baseline required");
   servingRoot=baseline;const context=await browser.newContext({viewport:{width:1440,height:1000}});let page;
   try{
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
    await page.locator("#settings").click();await page.locator("#history-enabled").check();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    await page.locator("#theme").click();await page.locator("#home-action-all").click();await page.locator("#fav-timestamp-converter").click();await page.locator("#open-timestamp-converter").click();await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.8.1-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
    // First use a single controlled tab for the failure case. Opening a new tab can schedule an independent browser update check.
    await page.evaluate(()=>{
     window.__upgradeFailures=[];
     navigator.serviceWorker.addEventListener("message",event=>{
      const d=event.data;
      if(d?.type==="TOOLBOX_INSTALL_FAILURE")window.__upgradeFailures.push({version:d.version,code:d.code,asset:d.asset});
     });
    });
    failedAssetRequests=0;blockFurtherWorkerFetch=false;upgradeTrace=[];servingRoot=root;substituteAsset=true;missingAsset="/assets/js/theme.js";
    await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    // Once the intended asset has failed, the server rejects further worker-script
    // downloads until explicit retry. This prevents automatic update checks from
    // starting another candidate install while inspecting the failed one.
    const intended=await until(label+" intended failure not observed",async()=>{
     const state=await page.evaluate(async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__upgradeFailures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent};
     });
     return {...state,failedAssetRequests,trace:upgradeTrace.slice()};
    },v=>v.failedAssetRequests>=1&&!v.installing&&!v.waiting&&v.failures.some(f=>f.version===candidateVersion&&f.code==="ASSET_INTEGRITY"&&f.asset==="assets/js/theme.js"));
    console.log(label+" intended worker failure: "+JSON.stringify(intended.failures));
    console.log(label+" failed-update diagnostic: "+await page.locator("#offline-status").textContent());
    console.log(label+" failed-update request trace: "+JSON.stringify(upgradeTrace));
    assert.ok(failedAssetRequests>=1,"No intended asset failure observed by server");
    // The accepted v1.8.1 UI predates ASSET_INTEGRITY; assert the actual worker message above, not a new UI diagnostic on the historical page.
    const settled=await page.evaluate(async ({oldCache,newCache})=>{
     let last=null,stableSince=0;const deadline=Date.now()+15000;
     while(Date.now()<deadline){
      const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
      const size=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
      last={old:names.includes(oldCache),next:names.includes(newCache),size,installing:!!reg.installing,waiting:!!reg.waiting};
      if(last.old&&!last.next&&last.size===113&&!last.installing&&!last.waiting){
       if(!stableSince)stableSince=Date.now();
       if(Date.now()-stableSince>=500)return last;
      }else stableSince=0;
      await new Promise(r=>setTimeout(r,50));
     }
     return last;
    },{oldCache,newCache});
    assert.deepEqual(settled,{old:true,next:false,size:113,installing:false,waiting:false});
    console.log(label+" failed upgrade settled: "+JSON.stringify(settled)+"; failed asset requests: "+failedAssetRequests);
    assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);
    // Reopen offline using the accepted snapshot; serve the accepted version while establishing the second controlled client to avoid an automatic competing candidate install.
    await context.setOffline(true);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});assert.match(await other.locator("footer").textContent(),/v1\.8\.1-rc\.1/);
    servingRoot=baseline;missingAsset=null;substituteAsset=false;blockFurtherWorkerFetch=false;upgradeTrace=null;await context.setOffline(false);
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" successful retry waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);assert.match(await other.locator("footer").textContent(),/v1\.8\.1-rc\.1/);
    assert.deepEqual(await page.evaluate(async ({oldCache,newCache})=>({old:(await caches.keys()).includes(oldCache),next:(await caches.keys()).includes(newCache),size:(await (await caches.open(newCache)).keys()).length}),{oldCache,newCache}),{old:true,next:true,size:113});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    let activated=false;const deadline=Date.now()+20000;
    while(Date.now()<deadline&&!activated){for(const worker of context.serviceWorkers()){try{activated=await worker.evaluate(async ({oldCache,newCache})=>self.registration.active?.state==="activated"&&!self.registration.waiting&&!(await caches.keys()).includes(oldCache)&&(await caches.keys()).includes(newCache),{oldCache,newCache});if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}
    assert.ok(activated,"Candidate did not activate after all controlled tabs closed");
    page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("footer").textContent(),/v1\.9\.9-rc\.1/);assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    assert.equal(await page.evaluate(()=>localStorage.getItem("support-toolbox-offline-enabled")),"1");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#home-action-favourites").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();await page.locator("#home-action-recent").click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());await page.locator('#categories button[data-category="Home"]').click();
    await context.setOffline(true);await page.reload({waitUntil:"load"});await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"),{},{timeout:15000});assert.match(await page.locator("#footer-version, footer").last().textContent(),/v1\.9\.9-rc\.1/);
    await page.locator("#search").fill("network investigation manager");await page.locator("#open-network-investigation-manager").click();assert.ok(await page.locator("#investigation-output").isVisible());
   }finally{missingAsset=null;substituteAsset=false;blockFurtherWorkerFetch=false;upgradeTrace=null;servingRoot=root;await context.close()}
  });
 }

 // OT28: collision and simulated eviction using the actual browser Cache API,
 // worker installation and normal activation. Separate synthetic contexts.
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"root":"subdirectory",baseline=process.env.TOOLBOX_V181_BASELINE_ROOT;
  const prefix="support-toolbox::"+origin+scope+"::",oldCache=prefix+"1.8.1-rc.1",newCache=prefix+candidateVersion+"::"+candidateSnapshot;
  const themeURL=new URL("assets/js/theme.js",origin+scope).href;
  async function startAccepted(context){
   servingRoot=baseline;const page=await context.newPage();await page.goto(origin+scope,{waitUntil:"load"});
   await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
   await page.locator("#settings").click();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
   await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:"load"});
   await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});
   assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
   assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);
   return page;
  }
  await check(label+" OT28 same-identity collision preserves pre-existing cache and accepted snapshot",async()=>{
   const context=await browser.newContext({viewport:{width:1440,height:1000}});
   try{
    const page=await startAccepted(context);
    await page.evaluate(async({newCache,themeURL})=>{
     const c=await caches.open(newCache);
     await c.put(themeURL,new Response("/* OT28 synthetic collision sentinel */",{headers:{"Content-Type":"text/javascript"}}));
     window.__ot28Failures=[];navigator.serviceWorker.addEventListener("message",e=>{if(e.data?.type==="TOOLBOX_INSTALL_FAILURE")window.__ot28Failures.push(e.data)});
    },{newCache,themeURL});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    blockFurtherWorkerFetch=true;
    const v=await until(label+" actual collision diagnostic",()=>page.evaluate(async({oldCache,newCache,themeURL})=>{
     const r=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
     const oldSize=names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0;
     let nextSize=0,sentinel=null;if(names.includes(newCache)){const c=await caches.open(newCache);nextSize=(await c.keys()).length;sentinel=await (await c.match(themeURL))?.text()}
     return {oldSize,nextSize,sentinel,installing:!!r.installing,waiting:!!r.waiting,failed:window.__ot28Failures.some(x=>x.code==="CACHE_COLLISION"&&x.version==="1.9.9-rc.1")};
    },{oldCache,newCache,themeURL}),v=>v.failed&&!v.installing&&!v.waiting);
    assert.deepEqual(v,{oldSize:113,nextSize:1,sentinel:"/* OT28 synthetic collision sentinel */",installing:false,waiting:false,failed:true});
    await context.setOffline(true);await page.reload({waitUntil:"load"});assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);
    console.log(label+" OT28 collision evidence "+JSON.stringify(v));
   }finally{servingRoot=root;blockFurtherWorkerFetch=false;await context.close()}
  });
  await check(label+" OT28 preactivation eviction preserves accepted snapshot and refuses missing asset",async()=>{
   const context=await browser.newContext({viewport:{width:1440,height:1000}});
   try{
    let page=await startAccepted(context);const other=await context.newPage();await other.goto(origin+scope,{waitUntil:"load"});
    await other.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});
    servingRoot=root;await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
    await until(label+" OT28 complete candidate waiting",()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),v=>v===true);
    assert.deepEqual(await page.evaluate(async({oldCache,newCache,themeURL})=>{
     const names=await caches.keys();if(!names.includes(oldCache)||!names.includes(newCache))return {missing:true};
     const c=await caches.open(newCache);return {oldSize:(await (await caches.open(oldCache)).keys()).length,newSize:(await c.keys()).length,removed:await c.delete(themeURL),after:(await c.keys()).length};
    },{oldCache,newCache,themeURL}),{oldSize:113,newSize:113,removed:true,after:112});
    await page.close();assert.ok(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await other.close();
    const state=await until(label+" OT28 incomplete candidate activation",async()=>{
     for(const worker of context.serviceWorkers()){try{
      const v=await worker.evaluate(async({oldCache,newCache})=>{
       const s=await status(),names=await caches.keys();if(s.version!=="1.9.9-rc.1"||self.registration.active?.state!=="activated"||self.registration.waiting)return null;
       return {status:s,oldPresent:names.includes(oldCache),newPresent:names.includes(newCache),oldSize:names.includes(oldCache)?(await (await caches.open(oldCache)).keys()).length:0};
      },{oldCache,newCache});if(v)return v;
     }catch{}}
     return null;
    },v=>v!==null,30000);
    assert.deepEqual(state,{status:{version:candidateVersion,complete:false,cached:112,total:113},oldPresent:true,newPresent:true,oldSize:113});
    upgradeTrace=[];page=await context.newPage();
    const responsePromise=page.waitForResponse(r=>r.url()===themeURL,{timeout:20000});
    await page.goto(origin+scope,{waitUntil:"load"});const response=await responsePromise;
    assert.equal(response.status(),503);assert.equal(response.fromServiceWorker(),true);
    assert.ok(!upgradeTrace.some(x=>x.path==="/assets/js/theme.js"),"Missing asset must not be fetched from network");
    console.log(label+" OT28 preactivation eviction evidence "+JSON.stringify(state)+"; missing asset HTTP "+response.status());
   }finally{servingRoot=root;upgradeTrace=null;await context.close()}
  });
 }
 }
 if(recoveryRequired)await ot34Recovery(browser,origin);
 if(recoveryRequired){
  if(results.length===198&&results.every(x=>x.pass)&&recoveryResults.length===16&&recoveryResults.every(x=>x.pass)){
   try{await require("./ot40-matched-performance.cjs")({browser,root,out,baseline:process.env.TOOLBOX_V181_BASELINE_ROOT});ot40PerformancePassed=true}
   catch(e){console.error("OT40 PERFORMANCE FAIL: "+e.stack)}
  }else console.error("OT40 PERFORMANCE NOT RUN: prerequisite workstation/recovery checks failed");
 }
 }finally{await browser.close()}
}
main().catch(e=>{results.push({name:"browser harness",pass:false,error:String(e)});console.error(e)}).finally(()=>{server.close();fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2));const passed=results.filter(x=>x.pass).length;console.log("BROWSER ACCEPTANCE: "+passed+"/"+results.length+" passed");process.exitCode=passed===results.length&&results.length===(process.env.GITHUB_REF==="refs/heads/development/v1.9.8-final-refinements"||fs.existsSync(path.join(process.env.TOOLBOX_V181_BASELINE_ROOT||"/nonexistent-ot28-baseline","sw.js"))?198:192)?0:1;if(recoveryRequired){fs.writeFileSync(path.join(out,"ot34-recovery-results.json"),JSON.stringify(recoveryResults,null,2));const n=recoveryResults.filter(x=>x.pass).length;console.log("OT34 RECOVERY ACCEPTANCE: "+n+"/16 passed; "+recoveryResults.length+" groups executed");if(n!==16||recoveryResults.length!==16)process.exitCode=1;if(!ot40PerformancePassed)process.exitCode=1}});
