"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const target=new URL(process.env.TOOLBOX_URL);assert.ok(["https://amateurfool.github.io/the-support-toolbox/","https://the-support-toolbox.pages.dev/"].includes(target.href));
(async()=>{const browser=await chromium.launch({channel:"chrome",headless:true});let count=0;try{
const context=await browser.newContext({serviceWorkers:"block"}),page=await context.newPage(),external=[],errors=[],payloadRequests=[];
page.on("dialog",d=>d.accept());page.on("pageerror",e=>errors.push(e.message));context.on("request",r=>{if(new URL(r.url()).origin!==target.origin)external.push(r.url());if((r.postData()||"").includes("API_PRIVATE_FIXTURE")||r.url().includes("API_PRIVATE_FIXTURE"))payloadRequests.push(r.url())});
await page.goto(target.href);
const outcome=await page.evaluate(async()=>{
 const w=new Worker(new URL("assets/js/api-worker.js",document.baseURI));let seq=0,rev=0;const send=(op,args={})=>new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>reject(Error("worker response timeout")),15000);w.onmessage=e=>{if(e.data.requestId!==id)return;clearTimeout(t);rev=e.data.revision;resolve(e.data)};w.onerror=e=>{clearTimeout(t);reject(Error(e.message))};w.postMessage({v:1,generation:1,requestId:id,expectedRevision:rev,op,args})});
 try{
 const checks=[];function check(name,pass){if(!pass)throw Error(name);checks.push(name)}
 check("worker init",(await send("init")).type==="result");
 const text="API_PRIVATE_FIXTURE"+"x".repeat(2097152-"API_PRIVATE_FIXTURE".length);
 for(let n=1;n<=4;n++){const r=await send("import",{kind:"manual",origin:"synthetic",blob:new Blob([text])});check("2 MiB source "+n,r.type==="result"&&r.payload.totalBytes===2097152*n)}
 const excess=await send("import",{kind:"manual",origin:"synthetic",text:"x"});check("aggregate one over rejected",excess.payload.code==="TOTAL_LIMIT"&&excess.revision===4);
 check("retained 8 MiB",(await send("status")).payload.totalBytes===8388608);
 await send("reset");
 for(let n=0;n<8;n++){const r=await send("import",{kind:"json",origin:"synthetic",text:"{}"});if(r.type!=="result")throw Error("source import")}
 check("ninth source rejected",(await send("import",{kind:"json",origin:"synthetic",text:"{}"})).payload.code==="UNSUPPORTED_OR_SOURCE_LIMIT");
 await send("reset");
 const snapshot={format:"support-toolbox-api-investigation",version:1,sources:[],notes:[{id:"note-1",kind:"observation",text:"Synthetic removed reference",references:["api-99"]}]};
 check("minimised snapshot restore",(await send("restore",{text:JSON.stringify(snapshot)})).type==="result");
 const restored=await send("import",{kind:"json",origin:"synthetic",text:"{}"});
 check("orphan cannot rebind",restored.payload.sources[0].id==="api-100"&&(await send("notes")).payload[0].references[0].resolved===false);
 await send("reset");
 check("rounded snapshot version rejected",(await send("restore",{text:JSON.stringify(snapshot).replace('"version":1','"version":1.00000000000000001')})).type==="error");
 return checks;
 }finally{w.terminate()}
});for(const n of outcome){console.log("PASS",n);count++}
for(const [dest,field] of [["data-redaction-tool","Original text"],["incident-report-builder","Investigation"],["escalation-and-handover-builder","Investigation and evidence"]]){
 await page.goto(target.href);await page.locator("#search").fill("Integration Investigation Manager");await page.locator("#open-integration-investigation-manager").click();const panel=page.locator("#sql-root");await panel.getByText("Local API worker ready.",{exact:true}).waitFor();
 await panel.getByRole("button",{name:"Prepare text report",exact:true}).click();await panel.getByText("Completed locally. Review limitations and exact output before using it.",{exact:true}).waitFor();const text=await panel.getByLabel("Exact output for review",{exact:true}).inputValue();
 const connected=page.locator("#connected-panel"),send=connected.getByRole("button",{name:"Send output to…",exact:true});await connected.getByLabel("Destination utility").selectOption(dest);await send.click();assert.equal(await page.locator("#preview-title").textContent(),"Integration Investigation Manager");
 await panel.getByLabel("I have reviewed the exact output for accuracy, authorisation and confidentiality",{exact:true}).check();await send.click();assert.equal(await panel.getByLabel(field,{exact:true}).inputValue(),text);console.log("PASS reviewed route",dest);count++;
}
assert.deepEqual(external,[]);assert.deepEqual(errors,[]);assert.deepEqual(payloadRequests,[]);assert.deepEqual(await page.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)].map(s=>s.includes("API_PRIVATE_FIXTURE"))),[false,false]);console.log("PASS hosted worker no observed evidence egress/persistence");count++;await context.close();console.log("LIVE API WORKER "+count+"/"+count+" passed");assert.equal(count,15);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
