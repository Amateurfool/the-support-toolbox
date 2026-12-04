"use strict";
// Development-only capability probe. No database engine, user input or runtime integration.
const {chromium}=require("playwright"),http=require("node:http"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const workerSource=String.raw`
self.onmessage=async({data})=>{
 if(data?.type!=="probe"||typeof data.origin!=="string")return;
 const blocked=async fn=>{try{await fn();return false}catch{return true}};
 const out={type:"result"};
 out.fetchSame=await blocked(()=>fetch(data.origin+"/should-not-request"));
 out.fetchExternal=await blocked(()=>fetch("https://example.invalid/should-not-request"));
 out.indexedDB=await blocked(()=>new Promise((resolve,reject)=>{const q=indexedDB.open("toolbox-probe");q.onsuccess=()=>{q.result.close();resolve()};q.onerror=reject;q.onblocked=reject}));
 out.cacheStorage=await blocked(()=>caches.open("toolbox-probe"));
 out.opfs=await blocked(()=>navigator.storage.getDirectory());
 out.wasm=!(await blocked(()=>WebAssembly.compile(Uint8Array.of(0,97,115,109,1,0,0,0))));
 out.evalBlocked=await blocked(()=>eval("1+1"));
 out.noDOM=typeof document==="undefined";
 postMessage(out);
};
`;
const iframeSource="("+function(workerSource){
 "use strict";
 let channel,worker,url;
 window.addEventListener("message",e=>{
  if(e.source!==parent||channel||e.data?.type!=="init"||e.ports.length!==1)return;
  channel=e.ports[0];
  let parentBlocked=false;try{void parent.document}catch{parentBlocked=true}
  try{
   url=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
   worker=new Worker(url);
   worker.onerror=()=>channel.postMessage({type:"error"});
   worker.onmessage=ev=>{if(ev.data?.type==="result")channel.postMessage({...ev.data,parentBlocked})};
   channel.onmessage=ev=>{
    if(ev.data?.type==="probe"&&typeof ev.data.origin==="string")worker.postMessage(ev.data);
    else if(ev.data?.type==="dispose"){worker.terminate();URL.revokeObjectURL(url);channel.postMessage({type:"disposed"});channel.close()}
   };
   channel.postMessage({type:"ready"});
  }catch{channel.postMessage({type:"error"})}
 });
}.toString()+")("+JSON.stringify(workerSource)+");";
const hash=crypto.createHash("sha256").update(iframeSource).digest("base64");
const sandboxDoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+hash+'\' \'wasm-unsafe-eval\'; worker-src blob:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>'+iframeSource+'<\/script>';
let received=0;
const server=http.createServer((req,res)=>{
 if(req.url.includes("should-not-request")){received++;res.writeHead(404).end();return}
 res.writeHead(200,{"Content-Type":"text/html","Cache-Control":"no-store"}).end("<!doctype html><title>Isolated probe</title>");
});
async function main(){
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
  for(const path of ["/","/the-support-toolbox/"]){
   const context=await browser.newContext({serviceWorkers:"block"});
   let requests=0;
   await context.route("**/should-not-request",r=>{requests++;return r.abort()});
   const page=await context.newPage();await page.goto(origin+path);
   const result=await page.evaluate(async({sandboxDoc,origin})=>{
    const frame=document.createElement("iframe");frame.setAttribute("sandbox","allow-scripts");frame.srcdoc=sandboxDoc;
    await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)});
    const ch=new MessageChannel();
    const next=()=>new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error("probe timeout")),3000);ch.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}});
    let p=next();frame.contentWindow.postMessage({type:"init"},"*",[ch.port2]);const ready=await p;if(ready.type!=="ready")throw Error("sandbox init failed");
    p=next();ch.port1.postMessage({type:"probe",origin});const result=await p;
    p=next();ch.port1.postMessage({type:"dispose"});const disposed=await p;ch.port1.close();frame.remove();
    return {...result,disposed:disposed.type==="disposed"};
   },{sandboxDoc,origin});
   console.log(path+" "+JSON.stringify(result));
   assert.equal(result.type,"result");
   for(const key of ["fetchSame","fetchExternal","indexedDB","cacheStorage","opfs","wasm","evalBlocked","noDOM","parentBlocked","disposed"])assert.equal(result[key],true,key);
   assert.equal(requests,0);assert.equal(received,0);
   await context.close();
   console.log("PASS restricted opaque-origin worker probe "+path);
  }
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1});
