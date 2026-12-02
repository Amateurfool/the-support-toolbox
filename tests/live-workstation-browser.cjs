"use strict";
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),out=path.join(root,"browser-evidence");
fs.mkdirSync(out,{recursive:true});
const results=[];
async function check(name,fn){try{await fn();results.push({name,pass:true});console.log("PASS "+name)}catch(e){results.push({name,pass:false,error:String(e)});console.error("FAIL "+name+": "+e.message)}}
async function readyOffline(page){
 await page.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();return reg?.active?.state==="activated"},{},{timeout:30000});
 for(let attempt=0;attempt<3;attempt++){
  await page.reload({waitUntil:"load"});
  try{
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller&&document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:5000});
   assert.match(await page.locator("#offline-status").textContent(),/36\/36/);
   return;
  }catch(e){console.log("Controlled reload attempt "+(attempt+1)+": "+await page.locator("#offline-status").textContent());if(attempt===2)throw e}
 }
}
async function main(){
 const target=new URL(process.env.TOOLBOX_URL);const origin=target.origin,scope=target.pathname;assert.ok(target.protocol==="https:"&&scope.endsWith("/"));
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 for(const [label,width,height] of [["desktop",1440,1000],["tablet",900,1024],["mobile",390,844],["narrow",320,800]]){
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block"}),page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.goto(target.href,{waitUntil:"load"});assert.match(await page.locator("footer").textContent(),/v1\.1\.0-rc\.1/);
   for(const theme of ["dark","light"]){
    if(theme==="light")await page.locator("#theme").click();
    await check(label+" "+theme+" layout, mascot, cards and containment",async()=>{
     const state=await page.evaluate(()=>{const im=document.querySelector(".workstation-art"),search=document.querySelector("#search"),copy=document.querySelector(".workstation-copy"),card=document.querySelector("#home-category-grid button"),r=x=>x.getBoundingClientRect(),over=document.documentElement.scrollWidth>innerWidth+1;return {theme:document.documentElement.dataset.theme,img:im.complete&&im.naturalWidth===903&&im.naturalHeight===348,over,search:r(search).width>0,copy:r(copy).width>0,card:r(card).width>0,cards:document.querySelectorAll("#home-category-grid button").length,order:innerWidth>1050?r(im).left>=r(copy).right-1:r(im).bottom<=r(search).top+1}});
     assert.equal(state.theme,theme);assert.equal(state.img,true);assert.equal(state.over,false);assert.ok(state.search&&state.copy&&state.card&&state.order,JSON.stringify(state));assert.equal(state.cards,8);
     assert.equal(await page.locator("#home-tool-count").textContent(),"63");
     assert.equal(await page.locator("#home-category-count").textContent(),"8");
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
 {
  const label=scope==="/"?"root":"subdirectory",context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],external=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(target.href))external.push(r.url())});page.on("dialog",d=>d.accept());
  try{
   await page.goto(origin+scope,{waitUntil:"load"});
   await check(label+" fresh cache and controlled reload",async()=>{
    await readyOffline(page);
    assert.match(await page.locator("#offline-status").textContent(),/36\/36/);assert.match(await page.locator("footer").textContent(),/v1\.1\.0-rc\.1/);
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
   {
    await page.locator("#home-action-all").click();
    const tools=await page.evaluate(()=>window.toolboxRegistry.filter(t=>t.status==="Available").map(({id,name})=>({id,name})));
    assert.equal(tools.length,63);
    for(const t of tools){
     await check("real browser mount/reset/back: "+t.name,async()=>{
      await page.locator("#open-"+t.id).click();assert.ok(await page.locator("#preview").isVisible());assert.equal(await page.locator("#preview-title").textContent(),t.name);
      const reset=page.locator("#sql-root").getByRole("button",{name:"Reset",exact:true});assert.equal(await reset.count(),1);await reset.click();await page.locator("#back").click();assert.equal(await page.locator("#tools article").count(),63);
     });
     if(await page.locator("#preview").isVisible())await page.locator("#back").click();
    }
    await page.locator('#categories button[data-category="Home"]').click();
   }

   await check(label+" quick command and help inventories",async()=>{
    await page.locator("#home-action-quick").click();assert.equal(await page.locator("#quick-results button").count(),82);await page.keyboard.press("Escape");
    await page.locator("#home-action-help").click();assert.match(await page.locator("#help-count").textContent(),/126/);await page.keyboard.press("Escape");
   });
   await check(label+" preferences, pins and collections",async()=>{
    await page.locator("#home-action-all").click();await page.locator("#pin-timestamp-converter").click();
    await page.locator('#categories button[data-category="Pinned tools"]').click();assert.ok(await page.locator("#open-timestamp-converter").isVisible());
    await page.locator('#categories button[data-category="My collections"]').click();await page.locator("#collection-name").fill("Synthetic acceptance");await page.getByRole("button",{name:"Create collection",exact:true}).click();
    assert.ok((await page.evaluate(()=>window.toolboxPreferences.get())).collections.some(g=>g.name==="Synthetic acceptance"));
    await page.locator('#categories button[data-category="Home"]').click();
   });
   await check(label+" focus mode restores navigation",async()=>{
    await page.locator("#focus-mode").click();assert.equal(await page.locator(".sidebar").isVisible(),false);await page.locator("#focus-mode").click();assert.ok(await page.locator(".sidebar").isVisible());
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
   await check(label+" security disclosure, no third-party requests or uncaught errors",async()=>{assert.match(await page.locator("#security-preview-notice").textContent(),/not an independently security-audited application/);assert.deepEqual(external,[]);assert.deepEqual(errors,[])});

   await check(label+" offline regex worker, connected workbench and help",async()=>{
    await context.setOffline(true);
    await page.locator("#search").fill("regular expression tester");await page.locator("#open-regular-expression-tester").click();
    const load=page.locator("#sql-root").getByRole("button",{name:/^Load (synthetic )?example$/i});await load.click();await page.locator("#sql-root").getByRole("button",{name:"Process",exact:true}).click();
    await page.waitForFunction(()=>Array.from(document.querySelectorAll("#sql-root textarea")).some(t=>t.readOnly&&t.value.includes("123")&&t.value.includes("456")),{},{timeout:10000});
    await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    await page.locator("#search").fill("sql query builder");await page.locator("#open-sql-query-builder").click();assert.ok(await page.locator("#connected-panel").isVisible());
    await page.locator("#back").click();await page.locator('#categories button[data-category="Home"]').click();
    await page.locator("#home-action-help").click();assert.ok(await page.locator("#help-dialog").isVisible());await page.keyboard.press("Escape");
    await context.setOffline(false);
   });
   await context.setOffline(false);await page.waitForFunction(()=>navigator.onLine,{},{timeout:10000});
   await check(label+" normal update check and cache removal preserve workspace",async()=>{
    await page.locator("#settings").click();await page.locator("#offline-check").click();await page.waitForFunction(()=>!document.querySelector("#offline-check").disabled&&document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:20000});
    assert.match(await page.locator("#offline-status").textContent(),/36\/36/);
    const saved=await page.evaluate(()=>JSON.stringify(window.toolboxPreferences.get()));
    await page.locator("#offline-remove").click();await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Offline disabled",{},{timeout:15000});
    assert.equal(await page.evaluate(()=>JSON.stringify(window.toolboxPreferences.get())),saved);
    assert.equal(await page.evaluate(async()=>!(await caches.keys()).some(k=>k.startsWith("support-toolbox::"+location.origin+new URL("./",location.href).pathname+"::"))),true);
    await page.close();const reopened=await context.newPage();try{
     await reopened.goto(target.href,{waitUntil:"load"});assert.match(await reopened.locator("footer").textContent(),/v1\.1\.0-rc\.1/);await reopened.locator("#settings").click();await reopened.locator("#offline-enable").click();
     await readyOffline(reopened);
     assert.match(await reopened.locator("#offline-status").textContent(),/36\/36/);assert.equal(await reopened.evaluate(()=>JSON.stringify(window.toolboxPreferences.get())),saved);
    }finally{await reopened.close()}
   });
  }finally{await context.close()}
 }

 }finally{await browser.close()}
}
main().catch(e=>{results.push({name:"browser harness",pass:false,error:String(e)});console.error(e)}).finally(()=>{fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2));const passed=results.filter(x=>x.pass).length;console.log("LIVE BROWSER ACCEPTANCE: "+passed+"/"+results.length+" passed");process.exitCode=passed===results.length&&results.length>=85?0:1});
