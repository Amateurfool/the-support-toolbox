"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),path=require("node:path");
const base=new URL(process.env.TOOLBOX_URL);const root=process.cwd(),sw=fs.readFileSync("sw.js","utf8");
const files=JSON.parse(sw.match(/const ASSETS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]).concat("sw.js");
const types={".html":/text\/html/i,".js":/javascript|ecmascript/i,".css":/text\/css/i,".json":/json/i,".png":/image\/png/i,".webp":/image\/webp/i};
async function run(){let failed=[];for(const file of files){try{
 const url=file==="index.html"?base:new URL(file,base);
 const options=()=>({redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(15000),headers:{"Cache-Control":"no-cache"}});
 let r=await fetch(url,options());
 if(r.status===308&&["about/index.html","legal/index.html"].includes(file)){
  const canonical=new URL(file.replace(/index\.html$/,""),base);
  const location=r.headers.get("location");assert.ok(location,"Missing redirect target");
  assert.equal(new URL(location,url).href,canonical.href,"Unexpected redirect destination");
  console.log("CANONICAL "+file+" -> "+canonical.href);
  r=await fetch(canonical,options());
 }
 assert.equal(r.status,200);assert.match(r.headers.get("content-type")||"",types[path.extname(file)]);
 const bytes=Buffer.from(await r.arrayBuffer()),hash=x=>crypto.createHash("sha256").update(x).digest("hex");assert.equal(hash(bytes),hash(fs.readFileSync(path.join(root,file))));console.log("PASS "+file+" "+hash(bytes));
 }catch(e){failed.push(file+": "+e.message)}}
 if(failed.length)console.log(failed.join("\n"));return failed.length;
}
(async()=>{for(let attempt=1;attempt<=12;attempt++){console.log("Live asset attempt "+attempt+" "+base.href);const failed=await run();if(!failed){console.log("LIVE ASSETS: "+files.length+"/"+files.length+" passed");return}if(attempt<12)await new Promise(r=>setTimeout(r,10000));}process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
