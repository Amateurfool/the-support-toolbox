"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p)),rules=read("_headers").toString().trim().split(/\n(?=\/)/).map(x=>x.trim().split("\n"));
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp"};
function responseHeaders(p){
 const out={};
 for(const [pattern,...lines] of rules)if(pattern==="/*"||pattern===p)for(const line of lines){const k=line.trim().slice(0,line.indexOf(":")-line.search(/\S/)),v=line.slice(line.indexOf(":")+1).trim();out[k]=out[k]?out[k]+", "+v:v;}
 return out;
}
const hits=[];let otherOrigin="";
const probe=String.raw`(async()=>{
 const result={},blocked=async f=>{try{await f();return false}catch{return true}};
 result.eval=await blocked(()=>eval("1+1"));
 result.same=await blocked(()=>fetch("/test-sink?same"));
 result.cross=await blocked(()=>fetch(window.__other+"/test-sink?cross"));
 result.xhr=await new Promise(resolve=>{try{const x=new XMLHttpRequest();x.open("GET","/test-sink?xhr");x.onload=()=>resolve(false);x.onerror=()=>resolve(true);x.send()}catch{resolve(true)}});
 navigator.sendBeacon("/test-sink?beacon","fictional"); // Return value reports queuing, not network delivery; recorder and violation events verify blocking.
 const node=document.createElement("div");document.body.append(node);node.style.width="17px";result.cssom=getComputedStyle(node).width==="17px";
 node.setAttribute("style","width:19px");result.attribute=getComputedStyle(node).width!=="19px";
 const script=document.createElement("script");script.textContent="window.__inlineExecuted=true";document.head.append(script);result.inline=!window.__inlineExecuted;
 const button=document.createElement("button");button.setAttribute("onclick","window.__handlerExecuted=true");document.body.append(button);button.click();result.handler=!window.__handlerExecuted;
 const style=document.createElement("style");style.textContent="body{outline:19px solid red}";document.head.append(style);result.inlineStyle=getComputedStyle(document.body).outlineWidth!=="19px";
 const priorBase=document.baseURI,base=document.createElement("base");base.href=window.__other+"/";document.head.append(base);result.base=document.baseURI===priorBase;
 const object=document.createElement("object");object.data="/test-sink?object";document.body.append(object);
 const blob=URL.createObjectURL(new Blob(["postMessage('unexpected')"],{type:"text/javascript"}));
 result.blobWorker=await new Promise(resolve=>{let w;const finish=value=>{w?.terminate();URL.revokeObjectURL(blob);resolve(value)};try{w=new Worker(blob);w.onmessage=()=>finish(false);w.onerror=()=>finish(true)}catch{finish(true)}});
 const img=document.createElement("img");img.src=window.__other+"/test-sink?img";document.body.append(img);
 const script2=document.createElement("script");script2.src=window.__other+"/test-sink?script";document.head.append(script2);
 const frame=document.createElement("iframe");frame.src="/test-sink?frame";document.body.append(frame);
 const form=document.createElement("form");form.action="/test-sink?form";document.body.append(form);form.submit();
 window.__probe=result;
})();`;
const dedicated=String.raw`(async()=>{let denied=false;try{await fetch("/test-sink?worker")}catch{denied=true}postMessage(denied)})();`;
const server=http.createServer((req,res)=>{
 const raw=new URL(req.url,"http://localhost"),sub=raw.pathname.startsWith("/the-support-toolbox/"),p0=sub?raw.pathname.slice("/the-support-toolbox".length):raw.pathname;
 if(p0==="/test-sink"){hits.push(raw.search);res.writeHead(200,{"Content-Type":"text/plain","Access-Control-Allow-Origin":"*"}).end("synthetic");return}
 if(p0==="/test-unprotected"){res.writeHead(200,{"Content-Type":"text/html"}).end("<!doctype html><title>Recorder control</title>");return}
 const h=sub?{}:responseHeaders(p0);
 if(p0==="/test-probe.js"){res.writeHead(200,{...h,"Content-Type":"text/javascript"}).end(probe);return}
 if(p0==="/test-worker.js"){res.writeHead(200,{...(sub?{}:responseHeaders("/assets/js/regex-worker.js")),"Content-Type":"text/javascript"}).end(dedicated);return}
 const p=p0.endsWith("/")?p0+"index.html":p0,file=path.resolve(root,"."+p);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404,{...h,"Content-Type":"text/html; charset=utf-8"}).end(read("404.html"));return}
 res.writeHead(200,{...h,"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"}).end(fs.readFileSync(file));
});
const other=http.createServer((req,res)=>{hits.push(new URL(req.url,"http://localhost").search);res.writeHead(200,{"Access-Control-Allow-Origin":"*","Content-Type":"text/plain"}).end("synthetic")});
const checks=[];
async function check(name,fn){try{await fn();checks.push({name,pass:true});console.log("PASS "+name)}catch(e){checks.push({name,pass:false});console.error("FAIL "+name+": "+e.message)}}
async function main(){
 await Promise.all([new Promise(r=>server.listen(0,"127.0.0.1",r)),new Promise(r=>other.listen(0,"127.0.0.1",r))]);
 const origin="http://127.0.0.1:"+server.address().port;otherOrigin="http://127.0.0.1:"+other.address().port;
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 for(const scope of ["/","/the-support-toolbox/"]){
  const label=scope==="/"?"Cloudflare simulation":"GitHub simulation";
  const context=await browser.newContext({reducedMotion:"reduce",forcedColors:"active",acceptDownloads:true});
  try{
   const page=await context.newPage();
   await check(label+" request recorder positive control",async()=>{await page.goto(origin+"/test-unprotected");const before=hits.length;await page.evaluate(async()=>{await fetch("/test-sink?control");navigator.sendBeacon("/test-sink?beacon-control","fictional")});for(let i=0;i<30&&hits.length<before+2;i++)await page.waitForTimeout(100);assert.equal(hits.length,before+2);assert.ok(hits.includes("?beacon-control"));});
   await check(label+" local application, canonical metadata, focus, theme and download",async()=>{
    await page.goto(origin+scope);assert.equal(await page.locator("html").getAttribute("lang"),"en-GB");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://the-support-toolbox.pages.dev/");
    assert.ok(await page.locator(".brand-heading img").evaluate(im=>im.complete&&im.naturalWidth>0));
    await page.keyboard.press("Tab");assert.ok(await page.locator(":focus").evaluate(e=>getComputedStyle(e).outlineStyle!=="none"));
    assert.equal(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches&&matchMedia("(forced-colors: active)").matches),true);
    await page.locator("#theme").click();assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator("#settings").click();
    const promise=page.waitForEvent("download");await page.locator("#export-workspace").click();const download=await promise;assert.match(download.suggestedFilename(),/\.json$/);
    await page.keyboard.press("Escape");assert.equal(await page.locator("#settings-dialog").isVisible(),false);
   });
   await check(label+" keyboard skip, dialog focus and reduced motion",async()=>{
    await page.goto(origin+scope);await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(()=>document.activeElement.classList.contains("skip")),true);
    await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),"directory");
    await page.locator("#settings").focus();await page.keyboard.press("Enter");
    assert.equal(await page.locator("#settings-dialog").isVisible(),true);
    assert.equal(await page.evaluate(()=>document.getElementById("settings-dialog").contains(document.activeElement)),true);
    await page.keyboard.press("Escape");assert.equal(await page.evaluate(()=>document.activeElement.id),"settings");
    const duration=await page.evaluate(()=>{const e=document.createElement("div");e.style.transitionDuration="10s";document.body.append(e);return parseFloat(getComputedStyle(e).transitionDuration)});
    assert.ok(duration<=0.001,"Reduced-motion rule did not override transition duration");
   });
   await check(label+" representative contrast in both themes and narrow layouts",async()=>{
    const c=await browser.newContext({viewport:{width:640,height:900},serviceWorkers:"block"});
    try{const p=await c.newPage();await p.goto(origin+scope);
     for(const theme of ["dark","light"]){
      if(theme==="light")await p.locator("#theme").click();
      assert.equal(await p.locator("html").getAttribute("data-theme"),theme);
      const ratios=await p.evaluate(()=>{
       const lum=rgb=>{const m=rgb.match(/[\d.]+/g);if(!m||m.length<3)throw Error("Unexpected colour");const a=m.slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
       const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
       return ["#settings","#search"].map(sel=>{const e=document.querySelector(sel),s=getComputedStyle(e);return {text:ratio(s.color,s.backgroundColor),border:ratio(s.borderTopColor,s.backgroundColor)}});
      });for(const ratio of ratios){assert.ok(ratio.text>=4.5);assert.ok(ratio.border>=3)}
      for(const width of [640,320]){await p.setViewportSize({width,height:900});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)}
      await p.setViewportSize({width:640,height:900});
     }
    }finally{await c.close()}
   });
   await check(label+" local documents, strict CSP and negative network controls",async()=>{
    for(const sub of ["about/","legal/"]){await page.goto(origin+scope+sub);assert.ok(await page.locator("h1").isVisible());assert.equal(await page.locator("html").getAttribute("data-theme"),"light");}
    await page.goto(origin+scope);const before=hits.length;
    await page.evaluate(({cross,src})=>{window.__other=cross;window.__violations=[];document.addEventListener("securitypolicyviolation",e=>window.__violations.push({directive:e.effectiveDirective,uri:e.blockedURI}));const s=document.createElement("script");s.src=src;document.head.append(s)},{cross:otherOrigin,src:origin+scope+"test-probe.js"});
    await page.waitForFunction(()=>!!window.__probe);
    const result=await page.evaluate(()=>window.__probe);
    assert.deepEqual(result,{eval:true,same:true,cross:true,xhr:true,cssom:true,attribute:true,inline:true,handler:true,inlineStyle:true,base:true,blobWorker:true});
    await page.waitForFunction(()=>window.__violations.some(v=>v.directive==="connect-src"&&v.uri.includes("?beacon")));await page.waitForTimeout(400);assert.equal(hits.length,before);
   });
   await check(label+" dedicated worker response policy",async()=>{
    const before=hits.length;const denied=await page.evaluate(src=>new Promise((resolve,reject)=>{const w=new Worker(src);w.onmessage=e=>{w.terminate();resolve(e.data)};w.onerror=reject}),origin+scope+"test-worker.js");
    assert.equal(denied,scope==="/");assert.equal(hits.length,before+(scope==="/"?0:1));
   });
   await check(label+" fresh offline install and cached local document",async()=>{
    await page.reload();await page.locator("#settings").click();await page.locator("#offline-enable").click();await page.keyboard.press("Escape");
    await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
    await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent==="Ready for offline use",{},{timeout:30000});
    assert.match(await page.locator("#offline-status").textContent(),/113\/113/);
    await context.setOffline(true);await page.reload();await page.waitForFunction(()=>document.querySelector("#offline-indicator").textContent.includes("Offline mode"));
    const blocked=await page.evaluate(async()=>{try{await fetch("/test-sink?offline");return false}catch{return true}});assert.equal(blocked,true);await context.setOffline(false);
   });
  }finally{await context.close()}
 }
 for(const [host,base,headers] of [["https://amateurfool.github.io","/the-support-toolbox/",{}],["https://the-support-toolbox.pages.dev","/",responseHeaders("/404.html")]]){
  for(const enabled of [true,false]){
   await check(host+" nested 404 "+(enabled?"JS":"no JS"),async()=>{
    const c=await browser.newContext({javaScriptEnabled:enabled});
    try{await c.route("**/*",async route=>{const u=new URL(route.request().url());if(u.origin!==host)return route.abort();if(u.pathname===base+"missing/deeper/page")return route.fulfill({status:404,headers:{...headers,"Content-Type":"text/html"},body:read("404.html")});const p=u.pathname.slice(base.length);if(["assets/images/branding/logo.webp","assets/images/branding/icon-32.png","assets/images/branding/workstation.webp"].includes(p))return route.fulfill({status:200,contentType:mime[path.extname(p)],body:read(p)});return route.abort()});
     const page=await c.newPage();const resp=await page.goto(host+base+"missing/deeper/page");assert.equal(resp.status(),404);
     assert.ok(await page.locator("h1").isVisible());if(enabled){assert.equal(await page.locator("#home").getAttribute("href"),base);assert.ok(await page.locator("#brand").evaluate(x=>x.complete&&x.naturalWidth>0));assert.equal(await page.locator("#fallback").isVisible(),false);assert.ok(await page.locator("#workstation").evaluate(x=>x.complete&&x.naturalWidth>0));const joke=page.locator("#joke"),button=page.locator("#another");assert.equal(await joke.getAttribute("aria-live"),"polite");assert.ok(await joke.textContent());await button.focus();assert.ok(await button.evaluate(e=>getComputedStyle(e).outlineStyle!=="none"));for(let i=0;i<25;i++){const before=await joke.textContent();await page.keyboard.press("Enter");assert.notEqual(await joke.textContent(),before)}assert.equal(await page.evaluate(()=>document.activeElement.id),"another")}else{assert.equal(await page.locator("#fallback a").count(),2);assert.ok(await page.locator("#fallback").isVisible());assert.ok(await page.locator("#joke").isVisible());assert.equal(await page.locator("#another").isVisible(),false)}for(const width of [320,640]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)}
    }finally{await c.close()}
   })
  }
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();other.close();const n=checks.filter(x=>x.pass).length;console.log("QUALITY HARDENING BROWSER: "+n+"/"+checks.length+" passed");if(n!==checks.length||checks.length!==18)process.exitCode=1});
