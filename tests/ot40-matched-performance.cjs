"use strict";
// OT40: separate supplementary timing groups; no changes to retained acceptance groups.
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),{createHash}=require("node:crypto"),{performance}=require("node:perf_hooks"),headers=require("./quality-hardening-headers.cjs");
const hash=b=>createHash("sha256").update(b).digest("hex");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp"};
const median=values=>{const a=values.filter(v=>v!==null).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null};
async function navigation(page){
 await page.waitForFunction(()=>performance.getEntriesByType("navigation")[0]?.loadEventEnd>0);
 return page.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0],r=performance.getEntriesByType("resource"),f=performance.getEntriesByType("paint").find(x=>x.name==="first-contentful-paint");return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:f?Math.round(f.startTime):null,resources:r.length,transfer:n.transferSize+r.reduce((v,x)=>v+x.transferSize,0)}});
}
module.exports=async({browser,root,out,baseline})=>{
 const records=[],summaries=[],report={browser:browser.version(),node:process.version,production:"b9df7e80372001a327d4990cbba183cc713f8010",runtimeBaseline:"fd219d4c36974c016c7b8af0a68a6d15085d3684",candidateSnapshot:"65df181d775592b3562b29c99d49797ee301eca44103b1058542e213d431572c",pairsPerLayout:7,viewport:{width:1440,height:1000},method:"same isolated HTTP server, identical verified root header policy, fresh context per version, alternating pair order; cold and same-context reload before opt-in, explicit service worker opt-in and offline reload; Navigation Timing not end-to-end task duration or SLA",records,summaries};
 let server,serving,requests=0;
 try{
  assert.ok(baseline&&fs.existsSync(path.join(baseline,"sw.js")),"Exact accepted production archive required");
  assert.equal(hash(fs.readFileSync(path.join(baseline,"_headers"))),hash(fs.readFileSync(path.join(root,"_headers"))),"Header policy must match");
  const versions=[{label:"production",version:"1.8.1-rc.1",dir:baseline},{label:"candidate",version:"1.9.9-rc.1",dir:root}];
  for(const v of versions){
   const bytes=fs.readFileSync(path.join(v.dir,"sw.js")),sw=bytes.toString("utf8");
   assert.equal(sw.match(/const VERSION="([^"]+)"/)[1],v.version);
   v.snapshot=sw.match(/const SNAPSHOT="([a-f0-9]{64})"/)?.[1]||null;
   const assets=JSON.parse(sw.match(/const ASSETS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]);assert.equal(assets.length,113);assert.equal(new Set(assets).size,113);
   v.digests=Object.fromEntries(assets.map(a=>[a,hash(fs.readFileSync(path.join(v.dir,a)))]));
   v.swDigest=hash(bytes);
   if(v.label==="candidate"){
    assert.equal(v.snapshot,report.candidateSnapshot);assert.deepEqual(v.digests,JSON.parse(sw.match(/const ASSET_DIGESTS=Object\.freeze\((\{[\s\S]*?\})\);/)[1]));
    assert.equal(hash(JSON.stringify(v.digests)),v.snapshot);
   }
  }
  assert.deepEqual(Object.keys(versions[0].digests),Object.keys(versions[1].digests));
  report.sourceBytes=versions.map(v=>({label:v.label,swSHA256:v.swDigest,assetsSHA256:hash(JSON.stringify(v.digests))}));
  server=http.createServer((req,res)=>{
   requests++;
   let p=new URL(req.url,"http://localhost").pathname;if(p.startsWith("/the-support-toolbox/"))p=p.slice("/the-support-toolbox".length);if(p.endsWith("/"))p+="index.html";
   const f=path.resolve(serving.dir,"."+p);
   if(!f.startsWith(serving.dir+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
   // Both archived _headers files were verified identical above; simulate the same root rules for both versions.
   res.writeHead(200,{...headers(req.url,root),"Content-Type":mime[path.extname(f)],"Cache-Control":p==="/sw.js"?"no-store":"public, max-age=300"});fs.createReadStream(f).pipe(res);
  });
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
  const origin="http://127.0.0.1:"+server.address().port;
  for(const scope of ["/","/the-support-toolbox/"]){
   const layout=scope==="/"?"root":"subdirectory",url=origin+scope,prefix="support-toolbox::"+url+"::";
   for(let pair=0;pair<7;pair++){
    const order=pair%2===0?versions:[...versions].reverse();
    for(let position=0;position<2;position++){
     const v=serving=order[position],context=await browser.newContext({viewport:report.viewport}),foreign=[],errors=[];
     const row={layout,pair:pair+1,position:position+1,version:v.label,measurements:{},pass:false};records.push(row);
     try{
      const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));context.on("request",r=>{if(!r.url().startsWith(origin+"/"))foreign.push(r.url())});
      const home=async response=>{assert.ok(response);assert.equal(response.status(),200);await page.locator("#home-tool-count").waitFor();assert.equal(await page.locator("#home-tool-count").textContent(),"201");assert.ok((await page.locator("footer").textContent()).includes("v"+v.version))};
      await home(await page.goto(url,{waitUntil:"load",timeout:30000}));await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled");
      row.measurements.cold=await navigation(page);
      assert.deepEqual(await page.evaluate(async()=>({registration:!!(await navigator.serviceWorker.getRegistration()),cache:(await caches.keys()).length})),{registration:false,cache:0});
      await home(await page.reload({waitUntil:"load",timeout:30000}));row.measurements.repeat=await navigation(page);
      assert.deepEqual(await page.evaluate(async()=>({registration:!!(await navigator.serviceWorker.getRegistration()),cache:(await caches.keys()).length})),{registration:false,cache:0});
      const start=performance.now();await page.locator("#settings").click();assert.equal(await page.locator("#history-enabled").isChecked(),false);await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
      await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error("Service worker readiness timeout")),25000))]));
      await home(await page.reload({waitUntil:"load",timeout:30000}));await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});
      assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller));row.offlinePreparationMs=Math.round(performance.now()-start);
      await context.setOffline(true);const before=requests;
      const response=await page.reload({waitUntil:"load",timeout:30000});await home(response);assert.equal(response.fromServiceWorker(),true);row.measurements.offline=await navigation(page);
      await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("cache ready")||document.querySelector("#offline-indicator").textContent==="Ready for offline use",null,{timeout:20000});
      assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
      const key=prefix+v.version+(v.snapshot?"::"+v.snapshot:"");
      const cache=await page.evaluate(async({key,prefix,digests,url})=>{
       const names=await caches.keys();if(!names.includes(key))throw Error("Expected snapshot missing");const c=await caches.open(key),keys=await c.keys(),bad=[];
       for(const [asset,expected] of Object.entries(digests)){const r=await c.match(new URL(asset,url).href);if(!r){bad.push(asset+":missing");continue}const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await r.arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");if(h!==expected)bad.push(asset+":digest")}
       return {scoped:names.filter(n=>n.startsWith(prefix)),count:keys.length,bad,enabled:localStorage.getItem("support-toolbox-offline-enabled"),controller:!!navigator.serviceWorker.controller};
      },{key,prefix,digests:v.digests,url});
      assert.deepEqual(cache,{scoped:[key],count:113,bad:[],enabled:"1",controller:true});row.cacheAssetsVerified=cache.count;
      const workerStart=performance.now();await page.locator("#search").fill("Advanced Log Explorer");await page.locator("#open-advanced-log-explorer").click();
      const panel=page.locator("#sql-root"),field=n=>panel.getByLabel(n,{exact:true}),button=n=>panel.getByRole("button",{name:n,exact:true}),done=()=>panel.getByText("Completed. Review coverage, limits and evidence before relying on results.",{exact:true}).waitFor();
      await panel.getByText("Local worker ready.",{exact:true}).waitFor();await field("Paste log text").fill("2026-12-07T10:00:00Z ERROR synthetic OT40");await button("Import source").click();await done();await field("Log analysis mode").selectOption("errors");await button("Process").click();await done();assert.equal(JSON.parse(await field("Result details (review before use)").inputValue()).faultCount,1);
      row.offlineWorkerFlowMs=Math.round(performance.now()-workerStart);row.offlineServerRequests=requests-before;assert.equal(row.offlineServerRequests,0);assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);row.pass=true;
      console.log("OT40 PERFORMANCE SAMPLE "+JSON.stringify(row));
     }catch(e){row.error=String(e);console.error("OT40 PERFORMANCE SAMPLE "+JSON.stringify(row));throw e}
     finally{await context.close()}
    }
   }
  }
  assert.equal(records.length,28);assert.ok(records.every(r=>r.pass));
  for(const layout of ["root","subdirectory"])for(const label of ["production","candidate"]){
   const rows=records.filter(r=>r.layout===layout&&r.version===label);assert.equal(rows.length,7);
   for(const kind of ["cold","repeat","offline"]){
    const samples=rows.map(r=>r.measurements[kind]);const result={layout,version:label,kind,n:samples.length,median:Object.fromEntries(Object.keys(samples[0]).map(k=>[k,median(samples.map(s=>s[k]))]))};summaries.push(result);console.log("OT40 PERFORMANCE MEDIAN "+JSON.stringify(result));
   }
   const ancillary={layout,version:label,offlinePreparationMs:median(rows.map(r=>r.offlinePreparationMs)),offlineWorkerFlowMs:median(rows.map(r=>r.offlineWorkerFlowMs)),cacheAssetsVerified:rows.reduce((n,r)=>n+r.cacheAssetsVerified,0),offlineServerRequests:rows.reduce((n,r)=>n+r.offlineServerRequests,0)};
   console.log("OT40 PERFORMANCE ANCILLARY "+JSON.stringify(ancillary));
  }
  report.pass=true;console.log("OT40 PERFORMANCE ACCEPTANCE: 28/28 contexts; 84/84 navigation measurements; 28/28 real offline worker flows; 3164 repeated cached asset byte checks");
 }catch(e){report.pass=false;report.error=String(e);throw e}
 finally{fs.writeFileSync(path.join(out,"ot40-performance-results.json"),JSON.stringify(report,null,2));if(server)await new Promise(resolve=>server.close(resolve))}
};
