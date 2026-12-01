"use strict";
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const hosts=["https://amateurfool.github.io/the-support-toolbox/","https://the-support-toolbox.pages.dev/"];
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 let failed=0;
 try{
 for(const host of hosts){
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage();page.setDefaultTimeout(10000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let passed=0,total=0;
  const check=async(name,fn)=>{total++;try{await fn();passed++;console.log("PASS",host,name)}catch(e){failed++;console.log("FAIL",host,name,e.message)}};
  try{
   await page.goto(host,{waitUntil:"load"});
   await check("candidate footer and preview disclosure",async()=>{assert.match(await page.locator("footer").innerText(),/Release Candidate v1\.0\.0-rc\.1/);assert.equal(await page.locator("#security-preview-notice").isVisible(),true)});
   const registry=await page.evaluate(()=>window.toolboxRegistry.map(t=>({id:t.id,name:t.name,category:t.category,status:t.status})));
   await check("63 available utilities / 8 categories",async()=>{assert.equal(registry.length,63);assert.equal(new Set(registry.map(t=>t.category)).size,8);assert.ok(registry.every(t=>t.status==="Available"))});
   const all=async()=>{await page.getByRole("button",{name:"All tools",exact:true}).click()};
   await all();
   let routes=0;
   for(const tool of registry){
    await check("utility opens and closes with contextual help: "+tool.name,async()=>{
      await page.locator("#open-"+tool.id).click();
      assert.equal(await page.locator("#preview-title").innerText(),tool.name);
      assert.ok(await page.locator("#sql-root").evaluate(e=>e.childElementCount>0));
      assert.equal(await page.locator("#utility-help").isVisible(),true);
      assert.equal(await page.locator("#utility-help").getAttribute("open"),null);
      routes+=await page.locator("#connected-panel select option").count();
      await page.locator("#back").click();
      assert.equal(await page.locator("#preview").isVisible(),false);
    });
    if(await page.locator("#preview").isVisible())await all();
   }
   await check("15 connected route options",async()=>assert.equal(routes,15));
   await check("Help Centre 126 entries and search",async()=>{
      await page.locator("#help-open").click();assert.match(await page.locator("#help-count").innerText(),/of 126 help entries/);
      await page.locator("#help-query").fill("SQL Formatter");assert.ok(await page.locator("#help-results details").count()>0);
      await page.getByRole("button",{name:"Close help",exact:true}).click();
      assert.equal(await page.locator("#help-dialog").isVisible(),false);
   });
   await check("82 quick-launch commands",async()=>{
      await page.locator("#quick-open").click();assert.equal(await page.evaluate(()=>window.toolboxProductivity.findCommands("").length),82);
      await page.locator("#quick-query").fill("SQL Formatter");await page.keyboard.press("Enter");
      assert.equal(await page.locator("#preview-title").innerText(),"SQL Formatter");
      await page.locator("#back").click();
   });
   await check("fresh complete service worker snapshot",async()=>{
      await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("worker readiness timeout")),25000))]));
      await page.reload({waitUntil:"load"});
      await page.waitForFunction(()=>navigator.serviceWorker.controller && document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:25000});
      const info=await page.evaluate(async()=>{const key="support-toolbox::"+new URL("./",document.baseURI).href+"::1.0.0-rc.1";const all=await caches.keys();if(!all.includes(key))return null;return (await (await caches.open(key)).keys()).length});
      assert.equal(info,35);
   });
   await check("offline reload and all 63 registry entries",async()=>{
      await context.setOffline(true);await page.reload({waitUntil:"load"});
      assert.match(await page.locator("footer").innerText(),/v1\.0\.0-rc\.1/);
      await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"));
      await all();assert.equal(await page.locator("#tools button[id^=open-]").count(),63);
   });
   await check("offline regex worker synthetic example",async()=>{
      await page.locator("#open-regular-expression-tester").click();
      await page.getByRole("button",{name:"Load synthetic example",exact:true}).click();
      await page.getByRole("button",{name:"Process",exact:true}).click();
      await page.waitForFunction(()=>[...document.querySelectorAll("#sql-root textarea")].some(t=>t.readOnly&&t.value.includes("123")&&t.value.includes("456")));
      await page.locator("#back").click();
   });
   await check("offline help and no uncaught page errors",async()=>{
      await page.locator("#help-open").click();assert.match(await page.locator("#help-count").innerText(),/of 126 help entries/);
      await page.getByRole("button",{name:"Close help",exact:true}).click();
      assert.deepEqual(errors,[]);
   });
  }catch(e){failed++;console.log("HOST ERROR",host,e.message)}
  finally{console.log("BROWSER HOST RESULT",host,passed+"/"+total);await context.close()}
 }
 }finally{await browser.close()}
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
