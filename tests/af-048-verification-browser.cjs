"use strict";
// Verification only. Serves exact immutable candidate/baseline on loopback.
// No genuine correspondence, data or production host requests.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const candidate=path.resolve(process.env.AF048_CANDIDATE),baseline=path.resolve(process.env.AF048_BASELINE);
let tree=candidate,stale=false,staleHits=0,blockWorker=false,trace=[];
const rules=fs.readFileSync(path.join(candidate,"_headers"),"utf8").trim().split(/\n(?=\/)/).map(x=>x.trim().split("\n"));
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,"http://localhost").pathname,sub=p.startsWith("/the-support-toolbox/"),route=sub?p.slice("/the-support-toolbox".length):p;
 if(route==="/sw.js"&&blockWorker){trace.push({route,blocked:true});res.writeHead(503).end();return}
 if(!sub&&route.endsWith("/index.html")){res.writeHead(302,{Location:p.slice(0,-10)}).end();return}
 const filePath=route.endsWith("/")?route+"index.html":route,root=stale&&filePath==="/legal/index.html"?baseline:tree,f=path.resolve(root,"."+filePath);
 if(stale&&["/sw.js","/index.html","/about/index.html","/legal/index.html"].includes(filePath))trace.push({route,filePath,tree:root===baseline?"baseline":"candidate"});
 if(root===baseline&&stale&&filePath==="/legal/index.html"){staleHits++;blockWorker=true;}
 if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 const h={"Content-Type":mime[path.extname(f)],"Cache-Control":"no-store"};
 if(!sub)for(const [pattern,...lines] of rules)if(pattern==="/*"||pattern===filePath)for(const line of lines){const i=line.indexOf(":"),k=line.slice(0,i).trim(),v=line.slice(i+1).trim();h[k]=h[k]?h[k]+", "+v:v}
 res.writeHead(200,h).end(fs.readFileSync(f));
});
const results=[];async function check(name,fn){try{await fn();results.push(true);console.log("PASS AF048 "+name);return true}catch(e){results.push(false);console.error("FAIL AF048 "+name+": "+e.message);return false}}
const pass="fictional test passphrase only";
const cache=p=>p.evaluate(async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async n=>[n,(await(await caches.open(n)).keys()).length]))));
async function settings(p){if(!await p.locator("#settings-dialog").evaluate(e=>e.open))await p.locator("#settings").click()}
async function ready(p,v){await p.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:30000});assert.match(await p.locator("#offline-status").textContent(),/113\/113/);assert.ok((await p.locator("#offline-status").textContent()).includes(v))}
async function prepare(p,v){await settings(p);await p.locator("#offline-enable").click();await p.waitForFunction(()=>["Offline cache prepared","Ready for offline use"].includes(document.querySelector("#offline-indicator").textContent),null,{timeout:30000});await p.reload({waitUntil:"load"});await ready(p,v);assert.deepEqual(Object.values(await cache(p)),[113])}
async function save(p,scope){return p.evaluate(async({scope,pass})=>{const a=toolboxCaseStorage.createAdapter({scope});await a.setup(pass,true);const c=toolboxCaseModel.create("Synthetic AF048 case");await a.save(c,null);a.dispose();return c.id},{scope,pass})}
async function intact(p,scope,id){assert.equal(await p.evaluate(async({scope,id,pass})=>{const a=toolboxCaseStorage.createAdapter({scope});try{await a.unlock(pass);return (await a.load(id)).title==="Synthetic AF048 case"}finally{a.dispose()}},{scope,id,pass}),true)}
function dialog(p){p.on("dialog",d=>d.accept());return p}
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port,browser=await chromium.launch({channel:"chrome",headless:true});console.log("AF048 browser "+browser.version());try{
for(const scope of ["/","/the-support-toolbox/"]){
 const label=scope==="/"?"Cloudflare root simulation":"GitHub subpath simulation",url=origin+scope;
 const test=(name,fn)=>check(label+" "+name,fn);
 tree=candidate;stale=false;const ctx=await browser.newContext({viewport:{width:1280,height:800}}),page=dialog(await ctx.newPage()),external=[],errors=[];ctx.on("request",r=>{if(!r.url().startsWith(origin+"/"))external.push(r.url())});page.on("pageerror",e=>errors.push(e.message));
 try{
 await page.goto(url);
 await test("default temporary and explicit offline/history opt-in",async()=>{assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);assert.equal(await page.evaluate(async()=>!navigator.serviceWorker.controller&&(await navigator.serviceWorker.getRegistrations()).length===0&&(await caches.keys()).length===0&&!toolboxPreferences.get().historyEnabled&&(await indexedDB.databases()).length===0),true)});
 await test("actual settings history consent and appearance objection",async()=>{await settings(page);assert.equal(await page.locator("#history-enabled").isChecked(),false);assert.equal(await page.evaluate(()=>{toolboxPreferences.visit(toolboxRegistry[0].id);return toolboxPreferences.get().recent.length}),0);await page.locator("#history-enabled").check();assert.equal(await page.evaluate(()=>{toolboxPreferences.visit(toolboxRegistry[0].id);return toolboxPreferences.get().recent.length}),1);await page.locator("#history-enabled").uncheck();assert.equal(await page.evaluate(()=>toolboxPreferences.get().recent.length),0);await page.locator("#remember-preferences").uncheck();assert.equal(await page.evaluate(()=>localStorage.getItem("toolbox-workbench-v1")===null&&localStorage.getItem("toolbox-theme")===null),true);await page.locator("#remember-preferences").check();await page.evaluate(()=>document.querySelector("#settings-dialog").close())});
 await test("rendered legal disclosures, optional prompts, contact and regulator links",async()=>{await page.goto(url+"legal/");const s=await page.locator("body").innerText();for(const word of ["113 fixed application assets","Saved cases may be lost","subject to browser behaviour","30 days","without completing an internal review","do not guarantee secure erasure"])assert.ok(s.includes(word),word);assert.equal(await page.locator("h3",{hasText:"Data protection complaints"}).count(),1);assert.equal(await page.locator("h4",{hasText:"Optional complaint prompts"}).count(),1);assert.ok(await page.locator('a[href="mailto:the-support-toolbox@amateur-fools.co.uk"]').count());assert.ok(await page.locator('a[href="https://ico.org.uk/make-a-complaint/"]').count());assert.equal(await page.locator("form,input,iframe").count(),0)});
 await test("keyboard skip and complaint/ICO links",async()=>{await page.goto(url+"legal/");await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("href")),"#content");await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>location.hash),"#content");const seen=[];for(let i=0;i<50;i++){await page.keyboard.press("Tab");seen.push(await page.evaluate(()=>document.activeElement.getAttribute("href")));if(seen.includes("https://ico.org.uk/make-a-complaint/")&&seen.includes("mailto:the-support-toolbox@amateur-fools.co.uk"))break}assert.ok(seen.includes("https://ico.org.uk/make-a-complaint/"));assert.ok(seen.includes("mailto:the-support-toolbox@amateur-fools.co.uk"))});
 await test("legal reflow 320/390/640/1280 CSS px",async()=>{for(const width of [320,390,640,1280]){await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"width "+width)}});
 for(const theme of ["dark","light"])await test("sampled complaint contrast "+theme,async()=>{await page.evaluate(t=>localStorage.setItem("toolbox-theme",t),theme);await page.reload();const ratios=await page.evaluate(()=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0),bg=e=>{for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x).backgroundColor;if(c!=="rgba(0, 0, 0, 0)"&&c!=="transparent")return rgb(c)}return [255,255,255]};const h=[...document.querySelectorAll("h3")].find(e=>e.textContent==="Data protection complaints"),out=[];for(let e=h;e&&!(e!==h&&e.matches("h3,h2"));e=e.nextElementSibling)for(const x of [e,...e.querySelectorAll("a")]){const a=lum(rgb(getComputedStyle(x).color)),b=lum(bg(x));out.push((Math.max(a,b)+.05)/(Math.min(a,b)+.05))}return out});assert.ok(ratios.length&&Math.min(...ratios)>=4.5,JSON.stringify(ratios));console.log("AF048 minimum sampled contrast",theme,Math.min(...ratios).toFixed(2))});
 await test("browser Windows-1252 decoding",async()=>{assert.equal(await page.evaluate(()=>new TextDecoder("windows-1252").decode(Uint8Array.of(128))),"€")});
 await page.goto(url);
 if(await test("fresh opt-in and complete 113 asset cache",()=>prepare(page,"1.8.1-rc.1"))){
 await test("offline Home, About and corrected Legal",async()=>{try{await ctx.setOffline(true);await page.goto(url+"legal/");assert.ok((await page.locator("body").innerText()).includes("Data protection complaints"));await page.goto(url+"about/");assert.match(await page.locator("footer").textContent(),/v1\.8\.1-rc\.1/);await page.goto(url);await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline mode · cache ready")}finally{await ctx.setOffline(false)}});
 let id;
 if(await test("synthetic encrypted case setup and reopen",async()=>{id=await save(page,url);await intact(page,url,id)})){
 await test("remove only cache retains encrypted case across reload",async()=>{await settings(page);await page.locator("#offline-remove").click();await page.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("Application cache removed"));assert.deepEqual(await cache(page),{});await intact(page,url,id);await page.reload();await intact(page,url,id)});
 await test("clear synthetic site data removes IndexedDB",async()=>{const cdp=await ctx.newCDPSession(page);await cdp.send("Storage.clearDataForOrigin",{origin,storageTypes:"all"});await page.reload();assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith("support-toolbox-cases-v1:")).length),0)});
 }}
 await test("no automatic external requests or uncaught page errors",async()=>{assert.deepEqual(external,[]);assert.deepEqual(errors,[])});
 }finally{await ctx.close()}
 tree=baseline;stale=false;const up=await browser.newContext({viewport:{width:1280,height:800}});let p=dialog(await up.newPage());
 try{await p.goto(url);
 if(await test("immutable accepted baseline 113-asset installation",()=>prepare(p,"1.8.0-rc.1"))){
 const id=await save(p,url);await p.evaluate(()=>{toolboxPreferences.toggle(toolboxRegistry[0].id);localStorage.setItem("toolbox-theme","light")});
 await p.evaluate(()=>{window.__af048Failures=[];navigator.serviceWorker.addEventListener("message",e=>{if(e.data?.type==="TOOLBOX_INSTALL_FAILURE")window.__af048Failures.push({version:e.data.version,code:e.data.code,asset:e.data.asset})})});
 tree=candidate;stale=true;blockWorker=false;trace=[];const prior=staleHits;
 const failureOK=await test("mixed-release legal response fails closed; old cache and case retained",async()=>{try{
 await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 const deadline=Date.now()+30000;let observed=null;
 while(Date.now()<deadline){observed=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {installing:!!r?.installing,waiting:!!r?.waiting,failures:window.__af048Failures.slice(),indicator:document.querySelector("#offline-indicator").textContent,detail:document.querySelector("#offline-status").textContent}});if(staleHits>prior&&!observed.installing&&!observed.waiting&&observed.failures.some(f=>f.version==="1.8.1-rc.1"&&f.code==="VERSION_MISMATCH"&&f.asset==="legal/index.html")&&observed.indicator==="Offline update failed")break;await new Promise(r=>setTimeout(r,100))}
 console.log(label+" intended failure "+JSON.stringify({staleHits:staleHits-prior,observed,trace}));
 assert.ok(staleHits>prior,"No intended stale legal response observed");
 assert.ok(observed?.failures.some(f=>f.version==="1.8.1-rc.1"&&f.code==="VERSION_MISMATCH"&&f.asset==="legal/index.html"),JSON.stringify(observed));
 assert.equal(observed.indicator,"Offline update failed");assert.match(observed.detail,/Application release mismatch.*legal\/index\.html/);
 let settled=null,stableSince=0;
 const stop=Date.now()+15000;
 while(Date.now()<stop){const r=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {installing:!!r?.installing,waiting:!!r?.waiting}}),c=await cache(p);settled={...r,c};if(!r.installing&&!r.waiting&&Object.keys(c).length===1&&Object.entries(c).some(([k,v])=>k.endsWith("1.8.0-rc.1")&&v===113)){if(!stableSince)stableSince=Date.now();if(Date.now()-stableSince>=500)break}else stableSince=0;await new Promise(r=>setTimeout(r,50))}
 assert.ok(stableSince&&Date.now()-stableSince>=500,JSON.stringify(settled));await intact(p,url,id);
 }finally{console.log(label+" stale response trace "+JSON.stringify(trace))}});
 stale=false;blockWorker=false;
 if(await test("successful retry waits with both complete snapshots",async()=>{assert.ok(failureOK,"Intended prior failure not established");await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting,null,{timeout:30000});const c=await cache(p);assert.equal(Object.keys(c).length,2,JSON.stringify(c));assert.ok(Object.values(c).every(v=>v===113),JSON.stringify(c));assert.match(await p.locator("footer").textContent(),/v1\.8\.0-rc\.1/)})){
 const q=dialog(await up.newPage());await up.setOffline(true);await q.goto(url);await up.setOffline(false);await test("second controlled tab stays on accepted version",async()=>assert.match(await q.locator("footer").textContent(),/v1\.8\.0-rc\.1/));await p.close();assert.ok(await q.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));await q.close();
 const deadline=Date.now()+20000;let activated=false;while(Date.now()<deadline&&!activated){for(const w of up.serviceWorkers()){try{activated=await w.evaluate(async()=>self.registration.active?.state==="activated"&&!self.registration.waiting&&(await caches.keys()).length===1&&(await caches.keys()).some(n=>n.endsWith("1.8.1-rc.1")));if(activated)break}catch{}}if(!activated)await new Promise(r=>setTimeout(r,100))}assert.ok(activated,"Candidate did not activate after all controlled tabs closed");p=dialog(await up.newPage());await p.goto(url);
 await test("activation removes old cache, preserves preferences and case",async()=>{await ready(p,"1.8.1-rc.1");const c=await cache(p);assert.equal(Object.keys(c).length,1);assert.ok(Object.entries(c).some(([k,v])=>k.endsWith("1.8.1-rc.1")&&v===113));await intact(p,url,id);assert.equal(await p.evaluate(()=>toolboxPreferences.get().favourites.length),1);assert.equal(await p.evaluate(()=>localStorage.getItem("toolbox-theme")),"light")});
 await test("corrected legal notice accessible offline after update",async()=>{try{await up.setOffline(true);await p.goto(url+"legal/");assert.ok((await p.locator("body").innerText()).includes("Saved cases may be lost"));assert.ok((await p.locator("body").innerText()).includes("Data protection complaints"));assert.match(await p.locator("footer").textContent(),/v1\.8\.1-rc\.1/)}finally{await up.setOffline(false)}});
 }}
 }finally{stale=false;blockWorker=false;await up.close()}
}
}finally{await browser.close();server.close();console.log("AF048 TARGETED BROWSER: "+results.filter(Boolean).length+"/"+results.length+" passed");if(results.length!==40||results.some(x=>!x))process.exitCode=1}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
